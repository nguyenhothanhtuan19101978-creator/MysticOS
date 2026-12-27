using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

internal sealed record WindowsDeploymentManifest(
    string DeploymentId,
    int CoordinatorSchemaVersion,
    int ParticipantManifestSchemaVersion,
    string ParticipantManifestDigest,
    string NodeExecutablePath,
    string NodeExecutableSha256,
    string WorkerBundlePath,
    string WorkerBundleSha256,
    string ConfigPath,
    string ConfigSha256,
    string WorkingDirectory)
{
    internal const int SupportedCoordinatorSchemaVersion = 3;
    internal const int SupportedParticipantManifestSchemaVersion = 3;
    internal const string SupportedParticipantManifestDigest =
        "c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb";

    private static readonly Regex IdentifierPattern = new(
        "^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$", RegexOptions.CultureInvariant);
    private static readonly Regex DigestPattern = new(
        "^[0-9a-f]{64}$", RegexOptions.CultureInvariant);

    internal static WindowsDeploymentManifest Parse(ReadOnlySpan<byte> manifestBytes)
    {
        using var document = JsonDocument.Parse(manifestBytes.ToArray());
        var root = document.RootElement;
        RequireObjectKeys(root,
            "schemaVersion", "deploymentId",
            "coordinatorSchemaVersion", "participantManifestSchemaVersion",
            "participantManifestDigest",
            "nodeExecutablePath", "nodeExecutableSha256",
            "workerBundlePath", "workerBundleSha256",
            "configPath", "configSha256", "workingDirectory");
        if (root.GetProperty("schemaVersion").GetInt32() != 2)
            throw new InvalidDataException("Unsupported deployment manifest schema.");

        var coordinatorSchemaVersion = root.GetProperty("coordinatorSchemaVersion").GetInt32();
        var participantManifestSchemaVersion = root.GetProperty("participantManifestSchemaVersion").GetInt32();
        var participantManifestDigest = RequiredDigest(root, "participantManifestDigest");
        if (coordinatorSchemaVersion != SupportedCoordinatorSchemaVersion ||
            participantManifestSchemaVersion != SupportedParticipantManifestSchemaVersion ||
            !StringComparer.Ordinal.Equals(participantManifestDigest, SupportedParticipantManifestDigest))
            throw new InvalidDataException("Deployment manifest coordinator readiness contract is unsupported.");

        var deploymentId = RequiredString(root, "deploymentId");
        if (!IdentifierPattern.IsMatch(deploymentId))
            throw new InvalidDataException("Deployment ID is invalid.");

        var manifest = new WindowsDeploymentManifest(
            deploymentId,
            coordinatorSchemaVersion,
            participantManifestSchemaVersion,
            participantManifestDigest,
            CanonicalAbsolutePath(RequiredString(root, "nodeExecutablePath"), "Node executable"),
            RequiredDigest(root, "nodeExecutableSha256"),
            CanonicalAbsolutePath(RequiredString(root, "workerBundlePath"), "Worker bundle"),
            RequiredDigest(root, "workerBundleSha256"),
            CanonicalAbsolutePath(RequiredString(root, "configPath"), "Worker config"),
            RequiredDigest(root, "configSha256"),
            CanonicalAbsolutePath(RequiredString(root, "workingDirectory"), "Working directory"));

        var artifactPaths = new[]
        {
            manifest.NodeExecutablePath, manifest.WorkerBundlePath, manifest.ConfigPath
        };
        if (artifactPaths.Distinct(StringComparer.OrdinalIgnoreCase).Count() != artifactPaths.Length)
            throw new InvalidDataException("Deployment artifact paths must be distinct.");
        if (artifactPaths.Any(path => StringComparer.OrdinalIgnoreCase.Equals(
                path, manifest.WorkingDirectory)))
            throw new InvalidDataException("Working directory must not be an artifact file path.");
        return manifest;
    }

    internal void VerifyArtifactFiles()
    {
        VerifyFile(NodeExecutablePath, NodeExecutableSha256, "Node executable");
        VerifyFile(WorkerBundlePath, WorkerBundleSha256, "Worker bundle");
        VerifyFile(ConfigPath, ConfigSha256, "Worker config");
        if (!Directory.Exists(WorkingDirectory))
            throw new FileNotFoundException("Deployment working directory does not exist.");
        var directory = new DirectoryInfo(WorkingDirectory);
        if ((directory.Attributes & FileAttributes.ReparsePoint) != 0)
            throw new InvalidDataException("Deployment working directory must not be a reparse point.");
    }

    internal static int RunSmoke()
    {
        var root = Path.Combine(Path.GetTempPath(), $"mysticos-manifest-{Guid.NewGuid():N}");
        Directory.CreateDirectory(root);
        try
        {
            var nodePath = Path.Combine(root, "node.exe");
            var bundlePath = Path.Combine(root, "worker.mjs");
            var configPath = Path.Combine(root, "config.json");
            File.WriteAllText(nodePath, "node-smoke");
            File.WriteAllText(bundlePath, "bundle-smoke");
            File.WriteAllText(configPath, "{\"schemaVersion\":1}");
            var manifestBytes = JsonSerializer.SerializeToUtf8Bytes(new
            {
                schemaVersion = 2,
                deploymentId = "smoke-deployment-v2",
                coordinatorSchemaVersion = SupportedCoordinatorSchemaVersion,
                participantManifestSchemaVersion = SupportedParticipantManifestSchemaVersion,
                participantManifestDigest = SupportedParticipantManifestDigest,
                nodeExecutablePath = Path.GetFullPath(nodePath),
                nodeExecutableSha256 = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(nodePath))).ToLowerInvariant(),
                workerBundlePath = Path.GetFullPath(bundlePath),
                workerBundleSha256 = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(bundlePath))).ToLowerInvariant(),
                configPath = Path.GetFullPath(configPath),
                configSha256 = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(configPath))).ToLowerInvariant(),
                workingDirectory = Path.GetFullPath(root)
            });

            var manifest = Parse(manifestBytes);
            manifest.VerifyArtifactFiles();
            Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_SCHEMA=PASS");
            Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_ARTIFACT_HASHES=PASS");

            File.AppendAllText(bundlePath, "-tampered");
            try
            {
                manifest.VerifyArtifactFiles();
                throw new InvalidOperationException("Tampered deployment bundle was accepted.");
            }
            catch (InvalidDataException)
            {
                Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_HASH_REJECTION=PASS");
            }

            var extraField = Encoding.UTF8.GetString(manifestBytes)
                .Replace("\"schemaVersion\":2", "\"schemaVersion\":2,\"unexpected\":true", StringComparison.Ordinal);
            try
            {
                _ = Parse(Encoding.UTF8.GetBytes(extraField));
                throw new InvalidOperationException("Unexpected manifest field was accepted.");
            }
            catch (InvalidDataException)
            {
                Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_EXTRA_FIELD_REJECTION=PASS");
            }

            var unsupportedReadiness = Encoding.UTF8.GetString(manifestBytes)
                .Replace("\"coordinatorSchemaVersion\":3", "\"coordinatorSchemaVersion\":4", StringComparison.Ordinal);
            try
            {
                _ = Parse(Encoding.UTF8.GetBytes(unsupportedReadiness));
                throw new InvalidOperationException("Unsupported coordinator readiness schema was accepted.");
            }
            catch (InvalidDataException)
            {
                Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_READINESS_SCHEMA_REJECTION=PASS");
            }

            var unsupportedParticipantManifestSchema = Encoding.UTF8.GetString(manifestBytes)
                .Replace("\"participantManifestSchemaVersion\":3", "\"participantManifestSchemaVersion\":4", StringComparison.Ordinal);
            try
            {
                _ = Parse(Encoding.UTF8.GetBytes(unsupportedParticipantManifestSchema));
                throw new InvalidOperationException("Unsupported participant manifest schema was accepted.");
            }
            catch (InvalidDataException)
            {
                Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_PARTICIPANT_SCHEMA_REJECTION=PASS");
            }

            var unsupportedDigest = Encoding.UTF8.GetString(manifestBytes)
                .Replace(SupportedParticipantManifestDigest, new string('f', 64), StringComparison.Ordinal);
            try
            {
                _ = Parse(Encoding.UTF8.GetBytes(unsupportedDigest));
                throw new InvalidOperationException("Unsupported participant manifest digest was accepted.");
            }
            catch (InvalidDataException)
            {
                Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_READINESS_DIGEST_REJECTION=PASS");
            }

            var legacyManifest = Encoding.UTF8.GetString(manifestBytes)
                .Replace("\"schemaVersion\":2", "\"schemaVersion\":1", StringComparison.Ordinal);
            try
            {
                _ = Parse(Encoding.UTF8.GetBytes(legacyManifest));
                throw new InvalidOperationException("Legacy deployment manifest schema was accepted.");
            }
            catch (InvalidDataException)
            {
                Console.WriteLine("WINDOWS_DEPLOYMENT_MANIFEST_V1_REJECTION=PASS");
            }
            return 0;
        }
        finally
        {
            try { Directory.Delete(root, recursive: true); } catch { }
        }
    }

    private static void VerifyFile(string path, string expectedDigest, string label)
    {
        var file = new FileInfo(path);
        if (!file.Exists)
            throw new FileNotFoundException($"Deployment {label} does not exist.", path);
        if ((file.Attributes & FileAttributes.ReparsePoint) != 0)
            throw new InvalidDataException($"Deployment {label} must not be a reparse point.");
        using var handle = File.OpenHandle(path, FileMode.Open, FileAccess.Read, FileShare.Read);
        using var input = new FileStream(handle, FileAccess.Read);
        var actualDigest = Convert.ToHexString(SHA256.HashData(input)).ToLowerInvariant();
        if (!StringComparer.Ordinal.Equals(actualDigest, expectedDigest))
            throw new InvalidDataException($"Deployment {label} SHA-256 mismatch.");
    }

    private static string CanonicalAbsolutePath(string value, string label)
    {
        if (!Path.IsPathFullyQualified(value) ||
            value.IndexOfAny(new[] { '\0', '"', '\r', '\n' }) >= 0)
            throw new InvalidDataException($"{label} path must be an absolute path without control characters.");
        var fullPath = Path.GetFullPath(value);
        if (!StringComparer.OrdinalIgnoreCase.Equals(
                Path.TrimEndingDirectorySeparator(fullPath),
                Path.TrimEndingDirectorySeparator(value)))
            throw new InvalidDataException($"{label} path must be canonical.");
        return fullPath;
    }

    private static string RequiredString(JsonElement root, string name)
    {
        var value = root.GetProperty(name);
        if (value.ValueKind != JsonValueKind.String ||
            string.IsNullOrWhiteSpace(value.GetString()))
            throw new InvalidDataException($"Deployment manifest {name} is required.");
        return value.GetString()!;
    }

    private static string RequiredDigest(JsonElement root, string name)
    {
        var value = RequiredString(root, name);
        if (!DigestPattern.IsMatch(value))
            throw new InvalidDataException($"Deployment manifest {name} must be lowercase SHA-256 hex.");
        return value;
    }

    private static void RequireObjectKeys(JsonElement value, params string[] expected)
    {
        if (value.ValueKind != JsonValueKind.Object)
            throw new InvalidDataException("Deployment manifest must be a JSON object.");
        var actual = value.EnumerateObject().Select(property => property.Name).ToArray();
        var wanted = expected.Order(StringComparer.Ordinal).ToArray();
        var sortedActual = actual.Order(StringComparer.Ordinal).ToArray();
        if (actual.Length != expected.Length ||
            sortedActual.Where((name, index) =>
                !StringComparer.Ordinal.Equals(name, wanted[index])).Any())
            throw new InvalidDataException(
                "Deployment manifest contains missing, duplicate or unexpected fields.");
    }
}
