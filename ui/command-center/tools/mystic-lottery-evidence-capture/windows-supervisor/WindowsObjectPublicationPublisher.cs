using System.Security.Cryptography;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// The native publication authority. Callers must authenticate the dedicated
/// publication pipe client before invoking this type.
/// </summary>
internal sealed class WindowsObjectPublicationPublisher
{
    private const int DefaultMaximumObjectBytes = 64 * 1024 * 1024;
    private static readonly Regex KeyPattern = new(
        "^sha256/([a-f0-9]{2})/([a-f0-9]{64})$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);
    private readonly string objectRoot;
    private readonly int maximumObjectBytes;

    internal WindowsObjectPublicationPublisher(string objectRoot, int maximumObjectBytes = DefaultMaximumObjectBytes)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(objectRoot);
        if (maximumObjectBytes < 1 || maximumObjectBytes > DefaultMaximumObjectBytes)
            throw new ArgumentOutOfRangeException(nameof(maximumObjectBytes));

        this.objectRoot = Path.TrimEndingDirectorySeparator(Path.GetFullPath(objectRoot));
        this.maximumObjectBytes = maximumObjectBytes;
        EnsureExistingDirectoryChain(this.objectRoot);
    }

    internal string Publish(string key, string contentHash, ReadOnlySpan<byte> bytes)
    {
        if (bytes.IsEmpty || bytes.Length > maximumObjectBytes)
            throw new InvalidDataException("PUBLICATION_PAYLOAD_SIZE_REJECTED");

        var match = KeyPattern.Match(key ?? string.Empty);
        if (!match.Success || !StringComparer.Ordinal.Equals(match.Groups[1].Value,
                match.Groups[2].Value[..2]))
            throw new InvalidDataException("PUBLICATION_KEY_INVALID");

        var digest = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
        if (!StringComparer.Ordinal.Equals(contentHash, "sha256:" + digest) ||
            !StringComparer.Ordinal.Equals(match.Groups[2].Value, digest))
            throw new InvalidDataException("PUBLICATION_HASH_MISMATCH");

        var hashDirectory = Path.Combine(objectRoot, "sha256");
        Directory.CreateDirectory(hashDirectory);
        EnsureExistingDirectoryChain(hashDirectory);

        var shardDirectory = Path.Combine(hashDirectory, digest[..2]);
        Directory.CreateDirectory(shardDirectory);
        EnsureExistingDirectoryChain(shardDirectory);

        var targetPath = Path.Combine(shardDirectory, digest);
        if (File.Exists(targetPath))
        {
            VerifyExistingObject(targetPath, digest, bytes);
            return key;
        }

        var temporaryPath = Path.Combine(shardDirectory, ".pending-" + Guid.NewGuid().ToString("N"));
        try
        {
            using (var stream = new FileStream(
                temporaryPath,
                FileMode.CreateNew,
                FileAccess.Write,
                FileShare.None,
                64 * 1024,
                FileOptions.WriteThrough))
            {
                stream.Write(bytes);
                stream.Flush(true);
            }

            File.SetAttributes(temporaryPath, FileAttributes.ReadOnly);
            try
            {
                // Same-directory rename is atomic on the target volume and does not replace.
                File.Move(temporaryPath, targetPath, false);
            }
            catch (IOException) when (File.Exists(targetPath))
            {
                VerifyExistingObject(targetPath, digest, bytes);
            }

            return key;
        }
        finally
        {
            if (File.Exists(temporaryPath))
            {
                try
                {
                    File.SetAttributes(temporaryPath, FileAttributes.Normal);
                    File.Delete(temporaryPath);
                }
                catch
                {
                    // Preserve the original publication failure; orphan inventory detects leftovers.
                }
            }
        }
    }

    private static void VerifyExistingObject(string path, string expectedDigest, ReadOnlySpan<byte> expectedBytes)
    {
        var attributes = File.GetAttributes(path);
        if ((attributes & (FileAttributes.Directory | FileAttributes.ReparsePoint)) != 0)
            throw new InvalidDataException("PUBLICATION_EXISTING_OBJECT_NOT_REGULAR");

        var existing = File.ReadAllBytes(path);
        var actualDigest = Convert.ToHexString(SHA256.HashData(existing)).ToLowerInvariant();
        if (!StringComparer.Ordinal.Equals(actualDigest, expectedDigest) ||
            !existing.AsSpan().SequenceEqual(expectedBytes))
            throw new InvalidDataException("PUBLICATION_EXISTING_OBJECT_CONFLICT");
    }

    private static void EnsureExistingDirectoryChain(string path)
    {
        var fullPath = Path.GetFullPath(path);
        var root = Path.GetPathRoot(fullPath)
            ?? throw new InvalidDataException("PUBLICATION_ROOT_INVALID");
        var current = root;
        var relative = fullPath[root.Length..];
        foreach (var segment in relative.Split(
                     [Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar],
                     StringSplitOptions.RemoveEmptyEntries))
        {
            current = Path.Combine(current, segment);
            if (!Directory.Exists(current))
                throw new DirectoryNotFoundException("PUBLICATION_DIRECTORY_MISSING");
            var attributes = File.GetAttributes(current);
            if ((attributes & FileAttributes.ReparsePoint) != 0 ||
                (attributes & FileAttributes.Directory) == 0)
                throw new InvalidDataException("PUBLICATION_REPARSE_POINT_REJECTED");
        }
    }
}
