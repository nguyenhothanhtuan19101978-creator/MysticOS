using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Org.BouncyCastle.Crypto.Parameters;
using Org.BouncyCastle.Crypto.Signers;
using Org.BouncyCastle.Security;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsEd25519SignatureVerifier
{
    private const string ManifestAttestationType = "mysticos-p1-a2-deployment-manifest-v2";
    private const string ManifestSigningContext = "MysticOS P1-A2 deployment manifest v2\n";

    internal sealed record TrustedKey(
        string KeyId,
        string Status,
        Ed25519PublicKeyParameters PublicKey,
        DateTimeOffset NotBefore,
        DateTimeOffset? NotAfter,
        DateTimeOffset? VerifyUntil);

    internal static TrustedKey ResolveTrustedKey(
        string keyringJson,
        string keyId,
        DateTimeOffset now)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(keyringJson);
        ArgumentException.ThrowIfNullOrWhiteSpace(keyId);

        using var document = JsonDocument.Parse(keyringJson);
        var root = document.RootElement;
        RequireObjectKeys(root, "schemaVersion", "keys");
        if (root.GetProperty("schemaVersion").GetInt32() != 1)
            throw new InvalidDataException("Unsupported release keyring schema.");
        var keys = root.GetProperty("keys");
        if (keys.ValueKind != JsonValueKind.Array || keys.GetArrayLength() == 0)
            throw new InvalidDataException("Trusted release keyring is empty.");

        var seen = new HashSet<string>(StringComparer.Ordinal);
        var activeCount = 0;
        TrustedKey? selected = null;
        foreach (var entry in keys.EnumerateArray())
        {
            RequireObjectKeys(entry,
                "keyId", "algorithm", "publicKeyPem", "status",
                "notBefore", "notAfter", "verifyUntil");
            var entryId = entry.GetProperty("keyId").GetString();
            if (string.IsNullOrWhiteSpace(entryId) ||
                !System.Text.RegularExpressions.Regex.IsMatch(
                    entryId, "^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$", System.Text.RegularExpressions.RegexOptions.CultureInvariant) ||
                !seen.Add(entryId))
                throw new InvalidDataException("Trusted release key IDs must be unique valid identifiers.");

            var algorithm = entry.GetProperty("algorithm").GetString();
            var status = entry.GetProperty("status").GetString();
            if (algorithm != "Ed25519" || status is not ("active" or "retired" or "revoked"))
                throw new InvalidDataException("Trusted release key algorithm or status is invalid.");
            if (status == "active") activeCount++;

            var notBefore = ParseTimestamp(entry.GetProperty("notBefore"), "notBefore");
            var notAfter = ParseNullableTimestamp(entry.GetProperty("notAfter"), "notAfter");
            var verifyUntil = ParseNullableTimestamp(entry.GetProperty("verifyUntil"), "verifyUntil");
            if (notAfter is not null && notAfter <= notBefore)
                throw new InvalidDataException("Key notAfter must be later than notBefore.");
            if (status == "retired" && verifyUntil is null)
                throw new InvalidDataException("Retired keys require verifyUntil.");
            if (status != "retired" && verifyUntil is not null)
                throw new InvalidDataException("Only retired keys may define verifyUntil.");

            var pem = entry.GetProperty("publicKeyPem").GetString();
            if (string.IsNullOrWhiteSpace(pem))
                throw new InvalidDataException("Trusted Ed25519 public key is missing.");
            var publicKey = ParseEd25519PublicKey(pem);
            var candidate = new TrustedKey(entryId, status, publicKey, notBefore, notAfter, verifyUntil);
            if (StringComparer.Ordinal.Equals(entryId, keyId))
                selected = candidate;
        }

        if (activeCount > 1)
            throw new InvalidDataException("Trusted release keyring may contain only one active key.");
        if (selected is null)
            throw new InvalidDataException("Deployment manifest references an unknown release key ID.");
        if (selected.Status == "revoked")
            throw new InvalidDataException("Deployment signing key is revoked.");
        if (now < selected.NotBefore || (selected.NotAfter is not null && now > selected.NotAfter))
            throw new InvalidDataException("Deployment signing key is outside its validity period.");
        if (selected.Status == "retired" && selected.VerifyUntil is { } retiredVerifyUntil && now > retiredVerifyUntil)
            throw new InvalidDataException("Retired deployment signing key verification window has expired.");
        return selected;
    }

    internal static WindowsDeploymentManifest VerifySignedDeploymentManifest(
        ReadOnlySpan<byte> manifestBytes,
        string attestationJson,
        string keyringJson,
        DateTimeOffset now)
    {
        if (manifestBytes.IsEmpty)
            throw new InvalidDataException("Deployment manifest is empty.");
        var deploymentManifest = WindowsDeploymentManifest.Parse(manifestBytes);

        using var attestationDocument = JsonDocument.Parse(attestationJson);
        var attestation = attestationDocument.RootElement;
        RequireObjectKeys(attestation,
            "schemaVersion", "attestationType", "algorithm", "keyId", "manifestSha256", "signature");
        if (attestation.GetProperty("schemaVersion").GetInt32() != 1 ||
            attestation.GetProperty("attestationType").GetString() != ManifestAttestationType ||
            attestation.GetProperty("algorithm").GetString() != "Ed25519")
            throw new InvalidDataException("Unsupported deployment manifest attestation schema or algorithm.");

        var keyId = attestation.GetProperty("keyId").GetString();
        if (string.IsNullOrWhiteSpace(keyId))
            throw new InvalidDataException("Deployment manifest key ID is missing.");
        var expectedDigest = "sha256:" + Convert.ToHexString(SHA256.HashData(manifestBytes)).ToLowerInvariant();
        if (!StringComparer.Ordinal.Equals(attestation.GetProperty("manifestSha256").GetString(), expectedDigest))
            throw new InvalidDataException("Deployment manifest digest mismatch.");

        var signatureText = attestation.GetProperty("signature").GetString();
        if (string.IsNullOrWhiteSpace(signatureText))
            throw new InvalidDataException("Deployment manifest signature is missing.");
        byte[] signature;
        try
        {
            signature = Convert.FromBase64String(signatureText);
        }
        catch (FormatException error)
        {
            throw new InvalidDataException("Deployment manifest signature encoding is invalid.", error);
        }
        if (signature.Length != 64 || Convert.ToBase64String(signature) != signatureText)
            throw new InvalidDataException("Deployment manifest signature must be canonical 64-byte base64.");

        var trustedKey = ResolveTrustedKey(keyringJson, keyId, now);
        var message = Encoding.UTF8.GetBytes(
            ManifestSigningContext + expectedDigest + "\n");
        if (!VerifyEd25519(trustedKey.PublicKey, message, signature))
            throw new CryptographicException("Deployment manifest Ed25519 signature verification failed.");
        return deploymentManifest;
    }

    internal static bool VerifyEd25519(
        Ed25519PublicKeyParameters publicKey,
        ReadOnlySpan<byte> message,
        ReadOnlySpan<byte> signature)
    {
        ArgumentNullException.ThrowIfNull(publicKey);
        if (signature.Length != 64)
            return false;
        var signer = new Ed25519Signer();
        signer.Init(false, publicKey);
        var messageBytes = message.ToArray();
        var signatureBytes = signature.ToArray();
        signer.BlockUpdate(messageBytes, 0, messageBytes.Length);
        return signer.VerifySignature(signatureBytes);
    }

    private static Ed25519PublicKeyParameters ParseEd25519PublicKey(string pem)
    {
        const string begin = "-----BEGIN PUBLIC KEY-----";
        const string end = "-----END PUBLIC KEY-----";
        var trimmed = pem.Trim();
        if (!trimmed.StartsWith(begin, StringComparison.Ordinal) ||
            !trimmed.EndsWith(end, StringComparison.Ordinal))
            throw new InvalidDataException("Trusted public key must be an Ed25519 SubjectPublicKeyInfo PEM.");
        var body = trimmed[begin.Length..^end.Length];
        byte[] der;
        try
        {
            der = Convert.FromBase64String(body);
        }
        catch (FormatException error)
        {
            throw new InvalidDataException("Trusted public key PEM encoding is invalid.", error);
        }
        if (Convert.ToBase64String(der) != string.Concat(body.Where(c => !char.IsWhiteSpace(c))))
            throw new InvalidDataException("Trusted public key PEM is not canonical base64.");
        var key = PublicKeyFactory.CreateKey(der);
        return key as Ed25519PublicKeyParameters
            ?? throw new InvalidDataException("Trusted public key must use Ed25519.");
    }

    private static DateTimeOffset ParseTimestamp(JsonElement value, string name)
    {
        if (value.ValueKind != JsonValueKind.String)
            throw new InvalidDataException($"{name} must be a canonical UTC ISO timestamp.");
        var text = value.GetString();
        if (!DateTimeOffset.TryParseExact(text, "yyyy-MM-dd'T'HH:mm:ss.fff'Z'",
                CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal,
                out var parsed) || parsed.ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'", CultureInfo.InvariantCulture) != text)
            throw new InvalidDataException($"{name} must be a valid canonical UTC ISO timestamp.");
        return parsed;
    }

    private static DateTimeOffset? ParseNullableTimestamp(JsonElement value, string name) =>
        value.ValueKind == JsonValueKind.Null ? null : ParseTimestamp(value, name);

    private static void RequireObjectKeys(JsonElement value, params string[] expected)
    {
        if (value.ValueKind != JsonValueKind.Object)
            throw new InvalidDataException("Expected a JSON object.");
        var actual = value.EnumerateObject().Select(property => property.Name).ToArray();
        var wanted = expected.Order(StringComparer.Ordinal).ToArray();
        var sortedActual = actual.Order(StringComparer.Ordinal).ToArray();
        if (actual.Length != expected.Length ||
            sortedActual.Where((name, index) => !StringComparer.Ordinal.Equals(name, wanted[index])).Any())
            throw new InvalidDataException("JSON object contains missing, duplicate or unexpected fields.");
    }

    internal static int RunSmoke()
    {
        // RFC 8032, section 7.1, test vector 1 (empty message).
        const string publicKeyHex = "d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a";
        const string privateSeedHex = "9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60";
        const string signatureHex = "e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e06522490155" +
                                    "5fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b";
        var publicKeyBytes = Convert.FromHexString(publicKeyHex);
        var publicKey = new Ed25519PublicKeyParameters(publicKeyBytes, 0);
        var signature = Convert.FromHexString(signatureHex);
        if (!VerifyEd25519(publicKey, ReadOnlySpan<byte>.Empty, signature))
            throw new CryptographicException("RFC 8032 Ed25519 positive vector failed.");
        signature[0] ^= 0x01;
        if (VerifyEd25519(publicKey, ReadOnlySpan<byte>.Empty, signature))
            throw new CryptographicException("RFC 8032 Ed25519 tampered-signature vector was accepted.");
        Console.WriteLine("WINDOWS_ED25519_RFC8032_POSITIVE=PASS");
        Console.WriteLine("WINDOWS_ED25519_TAMPER_REJECTION=PASS");

        const string publicKeyPem = "-----BEGIN PUBLIC KEY-----\n" +
            "MCowBQYDK2VwAyEA11qYAYKxCrfVS/7TyWQHOg7hcvPapiMlrwIaaPcHURo=\n" +
            "-----END PUBLIC KEY-----\n";
        const string keyId = "mysticos-release-ed25519-2026-01";
        var keyring = JsonSerializer.Serialize(new
        {
            schemaVersion = 1,
            keys = new[]
            {
                new
                {
                    keyId,
                    algorithm = "Ed25519",
                    publicKeyPem,
                    status = "active",
                    notBefore = "2020-01-01T00:00:00.000Z",
                    notAfter = (string?)null,
                    verifyUntil = (string?)null
                }
            }
        });
        var manifestBytes = JsonSerializer.SerializeToUtf8Bytes(new
        {
            schemaVersion = 2,
            deploymentId = "smoke-deployment-v2",
            coordinatorSchemaVersion = WindowsDeploymentManifest.SupportedCoordinatorSchemaVersion,
            participantManifestSchemaVersion = WindowsDeploymentManifest.SupportedParticipantManifestSchemaVersion,
            participantManifestDigest = WindowsDeploymentManifest.SupportedParticipantManifestDigest,
            nodeExecutablePath = Path.GetFullPath(Path.Combine(Path.GetTempPath(), "smoke-node.exe")),
            nodeExecutableSha256 = new string('0', 64),
            workerBundlePath = Path.GetFullPath(Path.Combine(Path.GetTempPath(), "smoke-worker.mjs")),
            workerBundleSha256 = new string('1', 64),
            configPath = Path.GetFullPath(Path.Combine(Path.GetTempPath(), "smoke-config.json")),
            configSha256 = new string('2', 64),
            workingDirectory = Path.GetFullPath(Path.GetTempPath())
        });
        var digest = "sha256:" + Convert.ToHexString(SHA256.HashData(manifestBytes)).ToLowerInvariant();
        var signingMessage = Encoding.UTF8.GetBytes(ManifestSigningContext + digest + "\n");
        var privateKey = new Ed25519PrivateKeyParameters(Convert.FromHexString(privateSeedHex), 0);
        var signer = new Ed25519Signer();
        signer.Init(true, privateKey);
        signer.BlockUpdate(signingMessage, 0, signingMessage.Length);
        var manifestSignature = signer.GenerateSignature();
        var attestation = JsonSerializer.Serialize(new
        {
            schemaVersion = 1,
            attestationType = ManifestAttestationType,
            algorithm = "Ed25519",
            keyId,
            manifestSha256 = digest,
            signature = Convert.ToBase64String(manifestSignature)
        });
        VerifySignedDeploymentManifest(
            manifestBytes, attestation, keyring, DateTimeOffset.Parse("2026-12-25T00:00:00.000Z"));
        Console.WriteLine("WINDOWS_ED25519_SIGNED_MANIFEST_POSITIVE=PASS");

        var tamperedManifest = Encoding.UTF8.GetBytes(
            Encoding.UTF8.GetString(manifestBytes).Replace(
                "smoke-deployment-v2", "tampered-deployment-v2", StringComparison.Ordinal));
        try
        {
            VerifySignedDeploymentManifest(
                tamperedManifest, attestation, keyring, DateTimeOffset.Parse("2026-12-25T00:00:00.000Z"));
            throw new CryptographicException("Tampered deployment manifest was accepted.");
        }
        catch (InvalidDataException)
        {
            Console.WriteLine("WINDOWS_ED25519_MANIFEST_DIGEST_REJECTION=PASS");
        }

        var revokedKeyring = JsonSerializer.Serialize(new
        {
            schemaVersion = 1,
            keys = new[]
            {
                new
                {
                    keyId,
                    algorithm = "Ed25519",
                    publicKeyPem,
                    status = "revoked",
                    notBefore = "2020-01-01T00:00:00.000Z",
                    notAfter = (string?)null,
                    verifyUntil = (string?)null
                }
            }
        });
        try
        {
            VerifySignedDeploymentManifest(
                manifestBytes, attestation, revokedKeyring, DateTimeOffset.Parse("2026-12-25T00:00:00.000Z"));
            throw new CryptographicException("Revoked deployment key was accepted.");
        }
        catch (InvalidDataException)
        {
            Console.WriteLine("WINDOWS_ED25519_REVOKED_KEY_REJECTION=PASS");
        }
        return 0;
    }
}
