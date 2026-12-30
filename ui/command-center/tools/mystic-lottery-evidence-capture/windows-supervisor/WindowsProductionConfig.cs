using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsProductionConfig
{
    private const int MaximumConfigBytes = 1024 * 1024;
    private const int MaximumResponseBytes = 64 * 1024 * 1024;
    private const int MaximumTimeoutMs = 600_000;
    private const int MaximumLeaseDurationMs = 3_600_000;
    private static readonly Regex IdentifierPattern = new(
        "^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$", RegexOptions.CultureInvariant);

    internal static string ResolveVerifiedObjectRoot(string configPath, string expectedSha256)
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("Production config validation requires Windows.");
        if (!Regex.IsMatch(expectedSha256, "^[0-9a-f]{64}$", RegexOptions.CultureInvariant))
            throw new InvalidDataException("PRODUCTION_CONFIG_EXPECTED_HASH_INVALID");

        var configInfo = new FileInfo(configPath);
        if (!configInfo.Exists || (configInfo.Attributes & FileAttributes.ReparsePoint) != 0 ||
            configInfo.Length <= 0 || configInfo.Length > MaximumConfigBytes)
            throw new InvalidDataException("PRODUCTION_CONFIG_FILE_INVALID");

        byte[] configBytes;
        using (var handle = File.OpenHandle(configPath, FileMode.Open, FileAccess.Read, FileShare.Read))
        using (var stream = new FileStream(handle, FileAccess.Read))
        using (var buffer = new MemoryStream(checked((int)configInfo.Length)))
        {
            stream.CopyTo(buffer);
            if (buffer.Length != configInfo.Length || buffer.Length > MaximumConfigBytes)
                throw new InvalidDataException("PRODUCTION_CONFIG_CHANGED_WHILE_READING");
            configBytes = buffer.ToArray();
        }

        var actualHash = Convert.ToHexString(SHA256.HashData(configBytes)).ToLowerInvariant();
        if (!StringComparer.Ordinal.Equals(actualHash, expectedSha256))
            throw new InvalidDataException("PRODUCTION_CONFIG_SHA256_MISMATCH");

        using var document = JsonDocument.Parse(configBytes);
        var root = document.RootElement;
        RequireObjectKeys(root, "schemaVersion", "dataRoot", "paths", "limits", "identity");
        if (root.GetProperty("schemaVersion").GetInt32() != 1)
            throw new InvalidDataException("PRODUCTION_CONFIG_SCHEMA_UNSUPPORTED");

        var dataRoot = CanonicalLocalAbsolutePath(RequiredString(root, "dataRoot"), "Data Root");
        var paths = root.GetProperty("paths");
        RequireObjectKeys(paths,
            "coordinatorDatabase", "attemptLedgerDatabase", "auditDatabase", "objectStoreDirectory");
        var coordinator = RequireRelativePath(paths, "coordinatorDatabase");
        var ledger = RequireRelativePath(paths, "attemptLedgerDatabase");
        var audit = RequireRelativePath(paths, "auditDatabase");
        var objectStore = RequireRelativePath(paths, "objectStoreDirectory");
        if (new[] { coordinator, ledger, audit }.Distinct(StringComparer.OrdinalIgnoreCase).Count() != 3)
            throw new InvalidDataException("PRODUCTION_CONFIG_DATABASE_PATHS_NOT_DISTINCT");

        var limits = root.GetProperty("limits");
        RequireObjectKeys(limits, "maxResponseBytes", "timeoutMs", "leaseDurationMs");
        _ = RequiredBoundedPositiveInteger(limits, "maxResponseBytes", MaximumResponseBytes);
        var timeoutMs = RequiredBoundedPositiveInteger(limits, "timeoutMs", MaximumTimeoutMs);
        var leaseDurationMs = RequiredBoundedPositiveInteger(limits, "leaseDurationMs", MaximumLeaseDurationMs);
        if (leaseDurationMs <= timeoutMs)
            throw new InvalidDataException("PRODUCTION_CONFIG_LIMITS_INVALID");

        var identity = root.GetProperty("identity");
        RequireObjectKeys(identity, "workerVersion", "policyVersion");
        if (!IdentifierPattern.IsMatch(RequiredString(identity, "workerVersion")) ||
            !IdentifierPattern.IsMatch(RequiredString(identity, "policyVersion")))
            throw new InvalidDataException("PRODUCTION_CONFIG_IDENTITY_INVALID");

        EnsureDirectoryChainIsNotReparsePoint(dataRoot);
        var objectRoot = Path.GetFullPath(Path.Combine(dataRoot, objectStore));
        var relativeObjectRoot = Path.GetRelativePath(dataRoot, objectRoot);
        if (relativeObjectRoot == "." || relativeObjectRoot == ".." ||
            relativeObjectRoot.StartsWith(".." + Path.DirectorySeparatorChar, StringComparison.Ordinal) ||
            Path.IsPathFullyQualified(relativeObjectRoot))
            throw new InvalidDataException("PRODUCTION_CONFIG_OBJECT_ROOT_ESCAPES_DATA_ROOT");

        EnsureDirectoryChainIsNotReparsePoint(objectRoot);
        return objectRoot;
    }

    internal static int RunSmoke()
    {
        var root = Path.Combine(Path.GetTempPath(), "mysticos-production-config-smoke-" + Guid.NewGuid().ToString("N"));
        var objectRoot = Path.Combine(root, "objects");
        var configPath = Path.Combine(root, "config.json");
        Directory.CreateDirectory(objectRoot);
        try
        {
            var bytes = JsonSerializer.SerializeToUtf8Bytes(CreateSmokeConfig(root, "objects"));
            File.WriteAllBytes(configPath, bytes);
            var digest = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
            var resolved = ResolveVerifiedObjectRoot(configPath, digest);
            if (!StringComparer.OrdinalIgnoreCase.Equals(resolved, objectRoot))
                throw new InvalidOperationException("PRODUCTION_CONFIG_OBJECT_ROOT_RESOLUTION_FAILED");
            Console.WriteLine("WINDOWS_PRODUCTION_CONFIG_OBJECT_ROOT_RESOLUTION=PASS");
            Console.WriteLine("WINDOWS_PRODUCTION_CONFIG_SHA256_BINDING=PASS");

            try
            {
                _ = ResolveVerifiedObjectRoot(configPath, new string('0', 64));
                throw new InvalidOperationException("PRODUCTION_CONFIG_TAMPERED_HASH_WAS_ACCEPTED");
            }
            catch (InvalidDataException error) when (error.Message == "PRODUCTION_CONFIG_SHA256_MISMATCH")
            {
                Console.WriteLine("WINDOWS_PRODUCTION_CONFIG_HASH_REJECTION=PASS");
            }

            var traversalBytes = JsonSerializer.SerializeToUtf8Bytes(CreateSmokeConfig(root, "../outside"));
            File.WriteAllBytes(configPath, traversalBytes);
            var traversalDigest = Convert.ToHexString(SHA256.HashData(traversalBytes)).ToLowerInvariant();
            try
            {
                _ = ResolveVerifiedObjectRoot(configPath, traversalDigest);
                throw new InvalidOperationException("PRODUCTION_CONFIG_OBJECT_ROOT_TRAVERSAL_WAS_ACCEPTED");
            }
            catch (InvalidDataException error) when (
                error.Message == "PRODUCTION_CONFIG_OBJECT_ROOT_ESCAPES_DATA_ROOT")
            {
                Console.WriteLine("WINDOWS_PRODUCTION_CONFIG_TRAVERSAL_REJECTION=PASS");
            }
            return 0;
        }
        finally
        {
            try { Directory.Delete(root, recursive: true); } catch { }
        }
    }

    private static object CreateSmokeConfig(string dataRoot, string objectStoreDirectory) => new
    {
        schemaVersion = 1,
        dataRoot,
        paths = new
        {
            coordinatorDatabase = "coordinator/quiescence.sqlite",
            attemptLedgerDatabase = "ledger/attempts.sqlite",
            auditDatabase = "audit/events.sqlite",
            objectStoreDirectory
        },
        limits = new { maxResponseBytes = 1024, timeoutMs = 1000, leaseDurationMs = 2000 },
        identity = new { workerVersion = "smoke-worker", policyVersion = "smoke-policy" }
    };

    private static string CanonicalLocalAbsolutePath(string value, string label)
    {
        if (!Path.IsPathFullyQualified(value) ||
            value.StartsWith(@"\\", StringComparison.Ordinal) ||
            value.StartsWith("//", StringComparison.Ordinal) ||
            value.IndexOfAny(new[] { '\0', '"', '\r', '\n' }) >= 0)
            throw new InvalidDataException("PRODUCTION_CONFIG_" + label.ToUpperInvariant().Replace(' ', '_') + "_PATH_INVALID");
        var fullPath = Path.GetFullPath(value);
        if (!StringComparer.OrdinalIgnoreCase.Equals(
                Path.TrimEndingDirectorySeparator(fullPath),
                Path.TrimEndingDirectorySeparator(value)))
            throw new InvalidDataException("PRODUCTION_CONFIG_" + label.ToUpperInvariant().Replace(' ', '_') + "_PATH_NOT_CANONICAL");
        return fullPath;
    }

    private static string RequireRelativePath(JsonElement paths, string name)
    {
        var value = RequiredString(paths, name);
        var normalized = value.Replace('/', Path.DirectorySeparatorChar)
            .Replace('\\', Path.DirectorySeparatorChar);
        if (value.Trim() != value || value.Length == 0 || Path.IsPathRooted(value) ||
            normalized.Split(Path.DirectorySeparatorChar).Any(part =>
                part.Length == 0 || part == "." || part == ".." || part.Contains(':')))
            throw new InvalidDataException("PRODUCTION_CONFIG_" + name.ToUpperInvariant() + "_PATH_INVALID");
        return normalized;
    }

    private static void EnsureDirectoryChainIsNotReparsePoint(string path)
    {
        var fullPath = Path.GetFullPath(path);
        var root = Path.GetPathRoot(fullPath)
            ?? throw new InvalidDataException("PRODUCTION_CONFIG_PATH_ROOT_INVALID");
        var current = root;
        EnsureRealDirectory(current);
        foreach (var segment in fullPath[root.Length..]
                     .Split(new[] { Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar },
                         StringSplitOptions.RemoveEmptyEntries))
        {
            current = Path.Combine(current, segment);
            EnsureRealDirectory(current);
        }
    }

    private static void EnsureRealDirectory(string path)
    {
        if (!Directory.Exists(path))
            throw new DirectoryNotFoundException("PRODUCTION_CONFIG_DIRECTORY_MISSING:" + path);
        var attributes = File.GetAttributes(path);
        if ((attributes & FileAttributes.Directory) == 0 ||
            (attributes & FileAttributes.ReparsePoint) != 0)
            throw new InvalidDataException("PRODUCTION_CONFIG_DIRECTORY_REPARSE_OR_INVALID:" + path);
    }

    private static string RequiredString(JsonElement parent, string name)
    {
        var value = parent.GetProperty(name);
        if (value.ValueKind != JsonValueKind.String || string.IsNullOrWhiteSpace(value.GetString()))
            throw new InvalidDataException("PRODUCTION_CONFIG_FIELD_INVALID:" + name);
        return value.GetString()!;
    }

    private static int RequiredBoundedPositiveInteger(JsonElement parent, string name, int maximum)
    {
        var value = parent.GetProperty(name);
        if (value.ValueKind != JsonValueKind.Number || !value.TryGetInt32(out var parsed) ||
            parsed < 1 || parsed > maximum)
            throw new InvalidDataException("PRODUCTION_CONFIG_FIELD_OUT_OF_RANGE:" + name);
        return parsed;
    }

    private static void RequireObjectKeys(JsonElement value, params string[] expected)
    {
        if (value.ValueKind != JsonValueKind.Object)
            throw new InvalidDataException("PRODUCTION_CONFIG_OBJECT_REQUIRED");
        var actual = value.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal).ToArray();
        var wanted = expected.Order(StringComparer.Ordinal).ToArray();
        if (actual.Length != expected.Length ||
            actual.Where((name, index) => !StringComparer.Ordinal.Equals(name, wanted[index])).Any())
            throw new InvalidDataException("PRODUCTION_CONFIG_FIELDS_MISMATCH");
    }
}
