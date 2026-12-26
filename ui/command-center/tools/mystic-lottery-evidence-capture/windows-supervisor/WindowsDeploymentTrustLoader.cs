namespace MysticOS.WindowsSupervisor;

internal static class WindowsDeploymentTrustLoader
{
    internal const string TrustDirectory =
        @"C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust";
    internal const string ManifestPath = TrustDirectory + @"\deployment-manifest.json";
    internal const string AttestationPath = TrustDirectory + @"\deployment-attestation.json";
    internal const string KeyringPath = TrustDirectory + @"\ed25519-keyring.json";
    private const int MaximumTrustFileBytes = 1024 * 1024;

    internal static WindowsDeploymentManifest LoadAndVerify()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("Deployment trust loading requires Windows.");

        EnsureDirectoryChainIsNotReparsePoint(TrustDirectory);
        WindowsTrustAclPolicy.ValidateDirectory(TrustDirectory);
        var manifestBytes = ReadTrustFile(ManifestPath, "deployment manifest");
        var attestationBytes = ReadTrustFile(AttestationPath, "deployment attestation");
        var keyringBytes = ReadTrustFile(KeyringPath, "independent Ed25519 keyring");

        var manifest = WindowsEd25519SignatureVerifier.VerifySignedDeploymentManifest(
            manifestBytes,
            new System.Text.UTF8Encoding(false, true).GetString(attestationBytes),
            new System.Text.UTF8Encoding(false, true).GetString(keyringBytes),
            DateTimeOffset.UtcNow);
        manifest.VerifyArtifactFiles();
        return manifest;
    }

    private static byte[] ReadTrustFile(string path, string label)
    {
        var info = new FileInfo(path);
        if (!info.Exists)
            throw new FileNotFoundException($"The {label} must be provisioned before service startup.", path);
        if ((info.Attributes & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException($"The {label} must not be a reparse point.");
        WindowsTrustAclPolicy.ValidateFile(path);
        if (info.Length <= 0 || info.Length > MaximumTrustFileBytes)
            throw new InvalidDataException($"The {label} size is outside the permitted bound.");

        using var handle = File.OpenHandle(path, FileMode.Open, FileAccess.Read, FileShare.Read);
        using var stream = new FileStream(handle, FileAccess.Read);
        using var buffer = new MemoryStream(checked((int)info.Length));
        stream.CopyTo(buffer);
        if (buffer.Length != info.Length || buffer.Length > MaximumTrustFileBytes)
            throw new InvalidDataException($"The {label} changed while being read.");
        return buffer.ToArray();
    }

    private static void EnsureDirectoryChainIsNotReparsePoint(string path)
    {
        var fullPath = Path.GetFullPath(path);
        var root = Path.GetPathRoot(fullPath)
            ?? throw new InvalidDataException("Trust directory must have a filesystem root.");
        var current = root;
        foreach (var segment in fullPath[root.Length..]
                     .Split(Path.DirectorySeparatorChar, StringSplitOptions.RemoveEmptyEntries))
        {
            current = Path.Combine(current, segment);
            if (!Directory.Exists(current))
                throw new DirectoryNotFoundException(
                    "The deployment trust directory must be provisioned before service installation.");
            var info = new DirectoryInfo(current);
            if ((info.Attributes & FileAttributes.ReparsePoint) != 0)
                throw new UnauthorizedAccessException(
                    "The deployment trust directory chain must not contain reparse points.");
        }
    }
}
