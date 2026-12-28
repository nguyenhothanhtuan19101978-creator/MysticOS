using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;

internal static class Program
{
    private const string Founder = "MysticOS-FounderAuth";
    private const string Zalo = "MysticOS-ZaloAuth";
    private const int MaximumPayloadBytes = 16 * 1024;

    private static readonly byte[] Magic = Encoding.ASCII.GetBytes("MOSB");
    private static readonly JavaScriptSerializer Json = new JavaScriptSerializer
    {
        MaxJsonLength = MaximumPayloadBytes,
        RecursionLimit = 8
    };

    private static int Main(string[] args)
    {
        if (args.Length != 1 || args[0] != "--self-test")
        {
            Console.Error.WriteLine("Usage: MysticOS.AuthServiceBootstrap.exe --self-test");
            return 2;
        }

        if (Environment.OSVersion.Platform != PlatformID.Win32NT)
        {
            Console.Error.WriteLine("AUTH_BOOTSTRAP_DPAPI=UNSUPPORTED_PLATFORM");
            return 3;
        }

        try
        {
            RunSelfTest();
            Console.WriteLine("AUTH_BOOTSTRAP_DPAPI_SELF_TEST=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine("AUTH_BOOTSTRAP_DPAPI_SELF_TEST=FAIL:" + error.GetType().Name);
            return 1;
        }
    }

    private static void RunSelfTest()
    {
        var founderSecrets = new Dictionary<string, string>
        {
            { "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY", EncodeSyntheticKey(0x31) },
            { "MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY", EncodeSyntheticKey(0x72) }
        };
        var zaloSecrets = new Dictionary<string, string>
        {
            { "MYSTICOS_ZALO_APP_SECRET_KEY", "synthetic-zalo-app-secret-0123456789" }
        };

        byte[] founderEnvelope = Protect(Founder, founderSecrets);
        byte[] zaloEnvelope = Protect(Zalo, zaloSecrets);
        AssertSecretsEqual(founderSecrets, Unprotect(Founder, founderEnvelope), "Founder");
        AssertSecretsEqual(zaloSecrets, Unprotect(Zalo, zaloEnvelope), "Zalo");
        Console.WriteLine("DPAPI_LOCALMACHINE_ROUNDTRIP=PASS");

        ExpectFailure(() => Unprotect(Zalo, founderEnvelope), "wrong service id");
        Console.WriteLine("DPAPI_SERVICE_BINDING=PASS");

        byte[] founderCiphertext = ReadCiphertext(founderEnvelope);
        ExpectFailure(() => ProtectedData.Unprotect(
            founderCiphertext, Entropy(Zalo), DataProtectionScope.LocalMachine), "wrong entropy");
        Console.WriteLine("DPAPI_WRONG_ENTROPY_DENIED=PASS");

        byte[] corrupted = (byte[])founderEnvelope.Clone();
        corrupted[corrupted.Length - 1] ^= 0x5a;
        ExpectFailure(() => Unprotect(Founder, corrupted), "corrupted ciphertext");
        ExpectFailure(() => Unprotect(Founder, new byte[] { 0x4d, 0x4f }), "truncated envelope");
        Console.WriteLine("DPAPI_CORRUPTION_AND_TRUNCATION_DENIED=PASS");

        ExpectFailure(() => Protect(Founder, new Dictionary<string, string>
        {
            { "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY", EncodeSyntheticKey(0x11) },
            { "MYSTICOS_UNKNOWN_SECRET", "synthetic" }
        }), "unknown Founder field");

        ExpectFailure(() => Protect(Zalo, new Dictionary<string, string>
        {
            { "MYSTICOS_ZALO_APP_SECRET_KEY", "synthetic-zalo-app-secret-0123456789" },
            { "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY", EncodeSyntheticKey(0x11) }
        }), "partial step-up configuration");

        ExpectFailure(() => Protect(Zalo, new Dictionary<string, string>
        {
            { "MYSTICOS_ZALO_APP_SECRET_KEY", "short" }
        }), "invalid Zalo app secret");
        Console.WriteLine("DPAPI_PAYLOAD_SCHEMA_FAIL_CLOSED=PASS");

        Array.Clear(founderEnvelope, 0, founderEnvelope.Length);
        Array.Clear(zaloEnvelope, 0, zaloEnvelope.Length);
        Array.Clear(founderCiphertext, 0, founderCiphertext.Length);
        Array.Clear(corrupted, 0, corrupted.Length);
    }

    private static byte[] Protect(string serviceId, IDictionary<string, string> secrets)
    {
        ValidateSecrets(serviceId, secrets);
        var payload = new Dictionary<string, object>
        {
            { "serviceId", serviceId },
            { "schemaVersion", 1 },
            { "secrets", new Dictionary<string, string>(secrets, StringComparer.Ordinal) }
        };
        byte[] plaintext = Encoding.UTF8.GetBytes(Json.Serialize(payload));
        if (plaintext.Length > MaximumPayloadBytes)
            throw new InvalidOperationException("Payload exceeds the configured size limit.");

        byte[] ciphertext = null;
        try
        {
            ciphertext = ProtectedData.Protect(
                plaintext, Entropy(serviceId), DataProtectionScope.LocalMachine);
            return WriteEnvelope(serviceId, ciphertext);
        }
        finally
        {
            Array.Clear(plaintext, 0, plaintext.Length);
            if (ciphertext != null) Array.Clear(ciphertext, 0, ciphertext.Length);
        }
    }

    private static IDictionary<string, string> Unprotect(string expectedServiceId, byte[] envelope)
    {
        string envelopeServiceId;
        byte[] ciphertext;
        ReadEnvelope(envelope, out envelopeServiceId, out ciphertext);
        try
        {
            if (!String.Equals(envelopeServiceId, expectedServiceId, StringComparison.Ordinal))
                throw new InvalidOperationException("Payload service binding mismatch.");

            byte[] plaintext = ProtectedData.Unprotect(
                ciphertext, Entropy(expectedServiceId), DataProtectionScope.LocalMachine);
            try
            {
                if (plaintext.Length == 0 || plaintext.Length > MaximumPayloadBytes)
                    throw new InvalidOperationException("Payload size is invalid.");

                var root = Json.DeserializeObject(Encoding.UTF8.GetString(plaintext))
                    as Dictionary<string, object>;
                if (root == null || root.Count != 3 ||
                    !root.ContainsKey("serviceId") ||
                    !root.ContainsKey("schemaVersion") ||
                    !root.ContainsKey("secrets") ||
                    !String.Equals(root["serviceId"] as string, expectedServiceId, StringComparison.Ordinal) ||
                    Convert.ToInt32(root["schemaVersion"]) != 1)
                    throw new InvalidOperationException("Payload schema or service binding is invalid.");

                var rawSecrets = root["secrets"] as Dictionary<string, object>;
                if (rawSecrets == null)
                    throw new InvalidOperationException("Payload secrets object is invalid.");

                var secrets = new Dictionary<string, string>(StringComparer.Ordinal);
                foreach (var item in rawSecrets)
                {
                    if (!(item.Value is string))
                        throw new InvalidOperationException("Payload secret value type is invalid.");
                    secrets.Add(item.Key, (string)item.Value);
                }
                ValidateSecrets(expectedServiceId, secrets);
                return secrets;
            }
            finally
            {
                Array.Clear(plaintext, 0, plaintext.Length);
            }
        }
        finally
        {
            Array.Clear(ciphertext, 0, ciphertext.Length);
        }
    }

    private static void ValidateSecrets(string serviceId, IDictionary<string, string> secrets)
    {
        if (secrets == null) throw new InvalidOperationException("Secrets are required.");

        string[] stepUpNames =
        {
            "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY",
            "MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY"
        };
        var allowed = serviceId == Founder
            ? new HashSet<string>(stepUpNames, StringComparer.Ordinal)
            : serviceId == Zalo
                ? new HashSet<string>(stepUpNames.Concat(new[] { "MYSTICOS_ZALO_APP_SECRET_KEY" }), StringComparer.Ordinal)
                : throw new InvalidOperationException("Unknown service identifier.");

        if (secrets.Keys.Any(key => !allowed.Contains(key)))
            throw new InvalidOperationException("Payload contains an unknown secret field.");

        bool hasSigning = secrets.ContainsKey(stepUpNames[0]);
        bool hasService = secrets.ContainsKey(stepUpNames[1]);
        if (hasSigning != hasService)
            throw new InvalidOperationException("Step-up keys must be configured together.");

        if (serviceId == Founder && secrets.Count != 0 && !hasSigning)
            throw new InvalidOperationException("Founder payload must contain the complete enabled step-up key pair.");
        if (serviceId == Zalo)
        {
            string appSecret;
            if (!secrets.TryGetValue("MYSTICOS_ZALO_APP_SECRET_KEY", out appSecret) ||
                appSecret.Length < 16 || appSecret.Length > 1024)
                throw new InvalidOperationException("Zalo App Secret length is invalid.");
        }

        if (hasSigning)
        {
            byte[] signing = DecodeCanonicalBase64Url(secrets[stepUpNames[0]]);
            byte[] service = DecodeCanonicalBase64Url(secrets[stepUpNames[1]]);
            try
            {
                if (signing.Length < 32 || service.Length < 32 ||
                    FixedTimeEquals(signing, service))
                    throw new InvalidOperationException("Step-up key material is invalid.");
            }
            finally
            {
                Array.Clear(signing, 0, signing.Length);
                Array.Clear(service, 0, service.Length);
            }
        }
    }

    private static byte[] DecodeCanonicalBase64Url(string value)
    {
        if (String.IsNullOrEmpty(value) ||
            value.Any(character => !(Char.IsLetterOrDigit(character) || character == '-' || character == '_')))
            throw new InvalidOperationException("Step-up key encoding is invalid.");

        string base64 = value.Replace('-', '+').Replace('_', '/');
        base64 += new string('=', (4 - base64.Length % 4) % 4);
        byte[] decoded;
        try { decoded = Convert.FromBase64String(base64); }
        catch (FormatException) { throw new InvalidOperationException("Step-up key encoding is invalid."); }

        string canonical = Convert.ToBase64String(decoded).TrimEnd('=').Replace('+', '-').Replace('/', '_');
        if (!String.Equals(canonical, value, StringComparison.Ordinal))
        {
            Array.Clear(decoded, 0, decoded.Length);
            throw new InvalidOperationException("Step-up key encoding is not canonical.");
        }
        return decoded;
    }

    private static bool FixedTimeEquals(byte[] left, byte[] right)
    {
        if (left.Length != right.Length) return false;
        int difference = 0;
        for (int index = 0; index < left.Length; index++)
            difference |= left[index] ^ right[index];
        return difference == 0;
    }

    private static byte[] Entropy(string serviceId)
    {
        return Encoding.UTF8.GetBytes("MysticOS|" + serviceId + "|SecretBootstrap|v1");
    }

    private static byte[] WriteEnvelope(string serviceId, byte[] ciphertext)
    {
        byte[] id = Encoding.UTF8.GetBytes(serviceId);
        if (id.Length == 0 || id.Length > 128 || ciphertext.Length == 0 ||
            ciphertext.Length > MaximumPayloadBytes * 2)
            throw new InvalidOperationException("Protected payload bounds are invalid.");

        byte[] result = new byte[7 + id.Length + ciphertext.Length];
        Buffer.BlockCopy(Magic, 0, result, 0, Magic.Length);
        result[4] = 1;
        Buffer.BlockCopy(BitConverter.GetBytes((ushort)id.Length), 0, result, 5, 2);
        Buffer.BlockCopy(id, 0, result, 7, id.Length);
        Buffer.BlockCopy(ciphertext, 0, result, 7 + id.Length, ciphertext.Length);
        return result;
    }

    private static void ReadEnvelope(byte[] envelope, out string serviceId, out byte[] ciphertext)
    {
        serviceId = null;
        ciphertext = null;
        if (envelope == null || envelope.Length < 8 ||
            !Magic.SequenceEqual(envelope.Take(4)) || envelope[4] != 1)
            throw new InvalidOperationException("Protected payload header is invalid.");

        int idLength = BitConverter.ToUInt16(envelope, 5);
        int cipherOffset = 7 + idLength;
        if (idLength == 0 || idLength > 128 || cipherOffset >= envelope.Length ||
            envelope.Length - cipherOffset > MaximumPayloadBytes * 2)
            throw new InvalidOperationException("Protected payload bounds are invalid.");

        serviceId = Encoding.UTF8.GetString(envelope, 7, idLength);
        ciphertext = new byte[envelope.Length - cipherOffset];
        Buffer.BlockCopy(envelope, cipherOffset, ciphertext, 0, ciphertext.Length);
    }

    private static byte[] ReadCiphertext(byte[] envelope)
    {
        string ignored;
        byte[] ciphertext;
        ReadEnvelope(envelope, out ignored, out ciphertext);
        return ciphertext;
    }

    private static string EncodeSyntheticKey(byte seed)
    {
        byte[] bytes = Enumerable.Repeat(seed, 32).ToArray();
        try { return Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_'); }
        finally { Array.Clear(bytes, 0, bytes.Length); }
    }

    private static void AssertSecretsEqual(
        IDictionary<string, string> expected, IDictionary<string, string> actual, string label)
    {
        if (expected.Count != actual.Count ||
            expected.Any(item => !actual.ContainsKey(item.Key) ||
                !String.Equals(item.Value, actual[item.Key], StringComparison.Ordinal)))
            throw new InvalidOperationException(label + " round-trip mismatch.");
    }

    private static void ExpectFailure(Action action, string label)
    {
        try { action(); }
        catch (Exception) { return; }
        throw new InvalidOperationException("Expected rejection did not occur: " + label);
    }
}
