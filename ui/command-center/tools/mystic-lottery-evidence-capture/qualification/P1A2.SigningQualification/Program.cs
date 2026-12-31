using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Text.Json;
using MysticOS.WindowsSupervisor;
using Org.BouncyCastle.Crypto.Parameters;
using Org.BouncyCastle.Crypto.Signers;
using Org.BouncyCastle.Pkcs;
using Org.BouncyCastle.Security;

namespace MysticOS.P1A2.SigningQualification;

internal static class Program
{
    private static int Main(string[] args)
    {
        if (args.Length == 2 && StringComparer.Ordinal.Equals(args[0], "--service"))
            return QualificationService.Run(args[1], verifyExisting: false);

        if (args.Length == 2 && StringComparer.Ordinal.Equals(args[0], "--service-verify-existing"))
            return QualificationService.Run(args[1], verifyExisting: true);

        if (args.Length == 2 && StringComparer.Ordinal.Equals(args[0], "--service-verify-reboot"))
            return QualificationService.Run(args[1], verifyExisting: true, verifyReboot: true);

        if (args.Length == 6 && StringComparer.Ordinal.Equals(args[0], "--service-access-probe"))
            return IdentityBoundaryService.Run(args[1], args[2], args[3], args[4], args[5]);

        if (args.Length == 4 && StringComparer.Ordinal.Equals(args[0], "--worker-access-probe"))
            return IdentityBoundaryProbe.RunWorker(args[1], args[2], args[3]);

        if (args.Length == 3 && StringComparer.Ordinal.Equals(args[0], "--service-evidence-read-probe"))
            return IdentityBoundaryEvidenceReadProbe.RunService(args[1], args[2]);

        if (args.Length == 3 && StringComparer.Ordinal.Equals(args[0], "--worker-evidence-read-probe"))
            return IdentityBoundaryEvidenceReadProbe.RunWorker(args[1], args[2]);

        if (args.Length == 2 && StringComparer.Ordinal.Equals(args[0], "--prepare-identity-results"))
            return IdentityBoundaryResultSecurity.Prepare(args[1]);

        if (args.Length == 2 && StringComparer.Ordinal.Equals(args[0], "--seal-identity-results"))
            return IdentityBoundaryResultSecurity.SealAll(args[1]);

        Console.Error.WriteLine("Usage: P1A2.SigningQualification.exe --service|--service-verify-existing|--service-verify-reboot <qualification-directory> | --service-access-probe <supervisor|broker> <protected-ciphertext-path> <ciphertext-base64> <sha256> <result-file-path> | --worker-access-probe <protected-ciphertext-path> <ciphertext-base64> <sha256> | --service-evidence-read-probe <broker|supervisor> <opposite-sealed-result-path> | --worker-evidence-read-probe <broker-result-path> <supervisor-result-path> | --prepare-identity-results <qualification-directory> | --seal-identity-results <qualification-directory>");
        return 2;
    }
}

internal static class QualificationService
{
    private const string ServiceName = "MysticOSP1A2SigningBroker";
    private const string ExpectedIdentity = @"NT SERVICE\MysticOSP1A2SigningBroker";
    private const uint ServiceWin32OwnProcess = 0x00000010;
    private const uint ServiceStartPending = 0x00000002;
    private const uint ServiceRunning = 0x00000004;
    private const uint ServiceStopped = 0x00000001;
    private const uint ErrorServiceSpecificError = 1066;

    private static readonly ServiceMainCallback ServiceMainRoot = ServiceMain;
    private static readonly HandlerExCallback HandlerRoot = Handler;
    private static string qualificationDirectory = string.Empty;
    private static string resultFileName = "qualification.result.txt";
    private static bool verifyExisting;
    private static bool verifyReboot;
    private static IntPtr statusHandle;

    internal static int Run(string path, bool verifyExisting, bool verifyReboot = false)
    {
        if (!OperatingSystem.IsWindows())
            return 3;

        qualificationDirectory = Path.GetFullPath(path);
        QualificationService.verifyExisting = verifyExisting;
        QualificationService.verifyReboot = verifyReboot;
        resultFileName = verifyReboot
            ? "qualification.reboot.result.txt"
            : verifyExisting
                ? "qualification.restart.result.txt"
                : "qualification.result.txt";
        var table = new[]
        {
            new ServiceTableEntry { Name = ServiceName, Procedure = ServiceMainRoot },
            new ServiceTableEntry { Name = null, Procedure = null }
        };

        if (Native.StartServiceCtrlDispatcherW(table))
            return 0;

        var error = Marshal.GetLastWin32Error();
        return error == 1063 ? 2 : 1;
    }

    private static void ServiceMain(uint argumentCount, IntPtr arguments)
    {
        statusHandle = Native.RegisterServiceCtrlHandlerExW(ServiceName, HandlerRoot, IntPtr.Zero);
        if (statusHandle == IntPtr.Zero)
            return;

        var exitCode = 0u;
        try
        {
            SetStatus(ServiceStartPending, 0, 0, 30_000, 1);
            var identity = WindowsIdentity.GetCurrent().Name;
            if (!StringComparer.OrdinalIgnoreCase.Equals(identity, ExpectedIdentity))
                throw new UnauthorizedAccessException("QUALIFICATION_SERVICE_IDENTITY_MISMATCH");

            SetStatus(ServiceRunning, 0, 0, 0, 0);
            var result = verifyExisting
                ? SyntheticSigningQualification.RunExisting(qualificationDirectory, identity)
                : SyntheticSigningQualification.Run(qualificationDirectory, identity);
            WriteResult(result);
        }
        catch (Exception error)
        {
            exitCode = 1;
            try
            {
                WriteResult(new[]
                {
                    verifyReboot
                        ? "P1A2_SYNTHETIC_DPAPI_ED25519_REBOOT_QUALIFICATION=FAIL"
                        : verifyExisting
                            ? "P1A2_SYNTHETIC_DPAPI_ED25519_RESTART_QUALIFICATION=FAIL"
                            : "P1A2_SYNTHETIC_DPAPI_ED25519_QUALIFICATION=FAIL",
                    "ERROR_TYPE=" + error.GetType().Name,
                    "ERROR=" + error.Message
                });
            }
            catch
            {
                // Preserve the SCM failure status if the result file cannot be written.
            }
        }
        finally
        {
            try
            {
                SetStatus(
                    ServiceStopped,
                    exitCode == 0 ? 0 : ErrorServiceSpecificError,
                    exitCode,
                    0,
                    0);
            }
            catch
            {
                // SCM already owns process/service failure handling.
            }
        }
    }

    private static uint Handler(uint control, uint eventType, IntPtr eventData, IntPtr context) => 0;

    private static void SetStatus(
        uint state,
        uint win32ExitCode,
        uint serviceSpecificExitCode,
        uint waitHint,
        uint checkpoint)
    {
        var status = new ServiceStatus
        {
            ServiceType = ServiceWin32OwnProcess,
            CurrentState = state,
            ControlsAccepted = 0,
            Win32ExitCode = win32ExitCode,
            ServiceSpecificExitCode = serviceSpecificExitCode,
            CheckPoint = checkpoint,
            WaitHint = waitHint
        };
        if (!Native.SetServiceStatus(statusHandle, ref status))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "SetServiceStatus failed.");
    }

    private static void WriteResult(IEnumerable<string> lines)
    {
        var path = Path.Combine(qualificationDirectory, resultFileName);
        using var stream = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.Read);
        using var writer = new StreamWriter(stream, new UTF8Encoding(false));
        foreach (var line in lines)
            writer.WriteLine(line);
        writer.Flush();
        stream.Flush(flushToDisk: true);
    }

    [UnmanagedFunctionPointer(CallingConvention.Winapi)]
    private delegate void ServiceMainCallback(uint argumentCount, IntPtr arguments);

    [UnmanagedFunctionPointer(CallingConvention.Winapi)]
    private delegate uint HandlerExCallback(uint control, uint eventType, IntPtr eventData, IntPtr context);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct ServiceTableEntry
    {
        [MarshalAs(UnmanagedType.LPWStr)]
        public string? Name;
        public ServiceMainCallback? Procedure;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct ServiceStatus
    {
        public uint ServiceType;
        public uint CurrentState;
        public uint ControlsAccepted;
        public uint Win32ExitCode;
        public uint ServiceSpecificExitCode;
        public uint CheckPoint;
        public uint WaitHint;
    }

    private static class Native
    {
        [DllImport("advapi32.dll", EntryPoint = "StartServiceCtrlDispatcherW", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool StartServiceCtrlDispatcherW([In] ServiceTableEntry[] serviceStartTable);

        [DllImport("advapi32.dll", EntryPoint = "RegisterServiceCtrlHandlerExW", CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern IntPtr RegisterServiceCtrlHandlerExW(
            string serviceName, HandlerExCallback handler, IntPtr context);

        [DllImport("advapi32.dll", EntryPoint = "SetServiceStatus", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool SetServiceStatus(IntPtr serviceStatusHandle, ref ServiceStatus serviceStatus);
    }
}

internal static class SyntheticSigningQualification
{
    private const string ServiceSidName = @"NT SERVICE\MysticOSP1A2SigningBroker";
    private const string ManifestAttestationType = "mysticos-p1-a2-deployment-manifest-v2";
    private const string ManifestSigningContext = "MysticOS P1-A2 deployment manifest v2\n";
    private const int MaximumPkcs8Bytes = 16 * 1024;
    private const int MaximumCiphertextBytes = 64 * 1024;
    private const uint CryptProtectUiForbidden = 0x00000001;

    internal static IReadOnlyList<string> Run(string root, string identity)
    {
        ValidateQualificationDirectory(root);
        if (!StringComparer.OrdinalIgnoreCase.Equals(identity, ServiceSidName))
            throw new UnauthorizedAccessException("QUALIFICATION_SERVICE_IDENTITY_MISMATCH");

        var lines = new List<string>
        {
            "P1A2_QUALIFICATION_IDENTITY=PASS",
            "P1A2_DPAPI_SCOPE=CURRENT_USER"
        };

        byte[]? seed = null;
        byte[]? pkcs8 = null;
        byte[]? ciphertext = null;
        byte[]? unprotectedPkcs8 = null;
        byte[]? expectedPublicKey = null;
        byte[]? actualPublicKey = null;
        byte[]? manifestBytes = null;
        byte[]? signingMessage = null;
        byte[]? signature = null;

        try
        {
            seed = RandomNumberGenerator.GetBytes(Ed25519PrivateKeyParameters.KeySize);
            var generatedPrivateKey = new Ed25519PrivateKeyParameters(seed, 0);
            var generatedPublicKey = generatedPrivateKey.GeneratePublicKey();
            expectedPublicKey = generatedPublicKey.GetEncoded();
            pkcs8 = PrivateKeyInfoFactory.CreatePrivateKeyInfo(generatedPrivateKey).GetEncoded();
            if (pkcs8.Length == 0 || pkcs8.Length > MaximumPkcs8Bytes)
                throw new InvalidDataException("SYNTHETIC_PKCS8_SIZE_INVALID");

            ciphertext = ProtectCurrentUser(pkcs8);
            if (ciphertext.Length == 0 || ciphertext.Length > MaximumCiphertextBytes)
                throw new InvalidDataException("SYNTHETIC_DPAPI_CIPHERTEXT_SIZE_INVALID");

            var ciphertextPath = Path.Combine(root, "synthetic-signing-key.dpapi");
            WriteNewBytes(ciphertextPath, ciphertext);
            lines.Add("P1A2_DPAPI_CURRENTUSER_PROTECT=PASS");
            lines.Add("P1A2_SYNTHETIC_CIPHERTEXT_SHA256=" +
                Convert.ToHexString(SHA256.HashData(ciphertext)));

            var readCiphertext = ReadBoundedCiphertext(ciphertextPath);
            try
            {
                if (!CryptographicOperations.FixedTimeEquals(ciphertext, readCiphertext))
                    throw new CryptographicException("SYNTHETIC_CIPHERTEXT_READBACK_MISMATCH");
                unprotectedPkcs8 = UnprotectCurrentUser(readCiphertext);
            }
            finally
            {
                CryptographicOperations.ZeroMemory(readCiphertext);
            }

            if (unprotectedPkcs8.Length == 0 || unprotectedPkcs8.Length > MaximumPkcs8Bytes)
                throw new InvalidDataException("SYNTHETIC_UNPROTECTED_PKCS8_SIZE_INVALID");

            var restoredPrivateKey = PrivateKeyFactory.CreateKey(unprotectedPkcs8)
                as Ed25519PrivateKeyParameters
                ?? throw new InvalidDataException("SYNTHETIC_UNPROTECTED_KEY_NOT_ED25519");
            actualPublicKey = restoredPrivateKey.GeneratePublicKey().GetEncoded();
            if (!CryptographicOperations.FixedTimeEquals(expectedPublicKey, actualPublicKey))
                throw new CryptographicException("SYNTHETIC_PUBLIC_KEY_BINDING_MISMATCH");

            lines.Add("P1A2_DPAPI_CURRENTUSER_UNPROTECT=PASS");
            lines.Add("P1A2_ED25519_PUBLIC_KEY_BINDING=PASS");

            var nodePath = Path.GetFullPath(Path.Combine(root, "synthetic-node.exe"));
            var bundlePath = Path.GetFullPath(Path.Combine(root, "synthetic-worker.mjs"));
            var configPath = Path.GetFullPath(Path.Combine(root, "synthetic-config.json"));
            var workingDirectory = Path.Combine(root, "synthetic-work");
            Directory.CreateDirectory(workingDirectory);

            var nodeBytes = Encoding.UTF8.GetBytes("P1A2 synthetic node placeholder");
            var bundleBytes = Encoding.UTF8.GetBytes("P1A2 synthetic worker placeholder");
            var configBytes = Encoding.UTF8.GetBytes("{\"schemaVersion\":1}");
            WriteNewBytes(nodePath, nodeBytes);
            WriteNewBytes(bundlePath, bundleBytes);
            WriteNewBytes(configPath, configBytes);

            manifestBytes = JsonSerializer.SerializeToUtf8Bytes(new
            {
                schemaVersion = 2,
                deploymentId = "synthetic-deployment-v2",
                coordinatorSchemaVersion = WindowsDeploymentManifest.SupportedCoordinatorSchemaVersion,
                participantManifestSchemaVersion = WindowsDeploymentManifest.SupportedParticipantManifestSchemaVersion,
                participantManifestDigest = WindowsDeploymentManifest.SupportedParticipantManifestDigest,
                nodeExecutablePath = nodePath,
                nodeExecutableSha256 = Convert.ToHexString(SHA256.HashData(nodeBytes)).ToLowerInvariant(),
                workerBundlePath = bundlePath,
                workerBundleSha256 = Convert.ToHexString(SHA256.HashData(bundleBytes)).ToLowerInvariant(),
                configPath,
                configSha256 = Convert.ToHexString(SHA256.HashData(configBytes)).ToLowerInvariant(),
                workingDirectory = Path.GetFullPath(workingDirectory)
            });
            WriteNewBytes(Path.Combine(root, "synthetic-manifest.json"), manifestBytes);

            var parsedManifest = WindowsDeploymentManifest.Parse(manifestBytes);
            parsedManifest.VerifyArtifactFiles();
            lines.Add("P1A2_SYNTHETIC_MANIFEST_SCHEMA_AND_ARTIFACT_HASHES=PASS");

            var digest = "sha256:" + Convert.ToHexString(SHA256.HashData(manifestBytes)).ToLowerInvariant();
            signingMessage = Encoding.UTF8.GetBytes(ManifestSigningContext + "sha256:" +
                digest["sha256:".Length..] + "\n");
            var signer = new Ed25519Signer();
            signer.Init(true, restoredPrivateKey);
            signer.BlockUpdate(signingMessage, 0, signingMessage.Length);
            signature = signer.GenerateSignature();

            var keyId = "mysticos-p1-a2-qualification-" + Guid.NewGuid().ToString("N");
            var publicKeyPem = EncodeEd25519SubjectPublicKeyInfoPem(expectedPublicKey);
            var keyringJson = JsonSerializer.Serialize(new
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
            var attestationJson = JsonSerializer.Serialize(new
            {
                schemaVersion = 1,
                attestationType = ManifestAttestationType,
                algorithm = "Ed25519",
                keyId,
                manifestSha256 = digest,
                signature = Convert.ToBase64String(signature)
            });

            WriteNewText(Path.Combine(root, "synthetic-keyring.json"), keyringJson);
            WriteNewText(Path.Combine(root, "synthetic-attestation.json"), attestationJson);

            _ = WindowsEd25519SignatureVerifier.VerifySignedDeploymentManifest(
                manifestBytes, attestationJson, keyringJson, DateTimeOffset.UtcNow);
            lines.Add("P1A2_SYNTHETIC_ED25519_SIGNING=PASS");
            lines.Add("P1A2_SYNTHETIC_EXISTING_VERIFIER_POSITIVE=PASS");

            var tamperedManifest = Encoding.UTF8.GetBytes(
                Encoding.UTF8.GetString(manifestBytes).Replace(
                    "synthetic-deployment-v2", "tampered-deployment-v2", StringComparison.Ordinal));
            try
            {
                _ = WindowsEd25519SignatureVerifier.VerifySignedDeploymentManifest(
                    tamperedManifest, attestationJson, keyringJson, DateTimeOffset.UtcNow);
                throw new CryptographicException("SYNTHETIC_TAMPERED_MANIFEST_ACCEPTED");
            }
            catch (InvalidDataException)
            {
                lines.Add("P1A2_SYNTHETIC_MANIFEST_TAMPER_REJECTION=PASS");
            }
            finally
            {
                CryptographicOperations.ZeroMemory(tamperedManifest);
            }

            lines.Add("P1A2_SYNTHETIC_DPAPI_ED25519_QUALIFICATION=PASS");
            return lines;
        }
        finally
        {
            Zero(seed);
            Zero(pkcs8);
            Zero(unprotectedPkcs8);
            Zero(expectedPublicKey);
            Zero(actualPublicKey);
            Zero(signingMessage);
            Zero(signature);
            Zero(ciphertext);
            // The DPAPI ciphertext and public synthetic evidence remain in the isolated qualification directory.
        }
    }


    internal static IReadOnlyList<string> RunExisting(string root, string identity)
    {
        ValidateQualificationDirectory(root);
        if (!StringComparer.OrdinalIgnoreCase.Equals(identity, ServiceSidName))
            throw new UnauthorizedAccessException("QUALIFICATION_SERVICE_IDENTITY_MISMATCH");

        var lines = new List<string>
        {
            "P1A2_RESTART_QUALIFICATION_IDENTITY=PASS",
            "P1A2_RESTART_DPAPI_SCOPE=CURRENT_USER"
        };

        byte[]? ciphertext = null;
        byte[]? unprotectedPkcs8 = null;
        byte[]? actualPublicKey = null;
        byte[]? trustedPublicKey = null;
        byte[]? manifestBytes = null;
        byte[]? signingMessage = null;
        byte[]? signature = null;
        byte[]? tamperedManifest = null;

        try
        {
            var ciphertextPath = Path.Combine(root, "synthetic-signing-key.dpapi");
            ciphertext = ReadBoundedFile(ciphertextPath, MaximumCiphertextBytes);
            var ciphertextSha256 = Convert.ToHexString(SHA256.HashData(ciphertext));
            var initialResult = ReadBoundedText(
                Path.Combine(root, "qualification.result.txt"), 64 * 1024);
            var originalHashLine = initialResult
                .Split(new[] { "\r\n", "\n" }, StringSplitOptions.None)
                .SingleOrDefault(line => line.StartsWith(
                    "P1A2_SYNTHETIC_CIPHERTEXT_SHA256=", StringComparison.Ordinal));
            if (originalHashLine is null ||
                !StringComparer.Ordinal.Equals(
                    originalHashLine["P1A2_SYNTHETIC_CIPHERTEXT_SHA256=".Length..],
                    ciphertextSha256))
                throw new CryptographicException("SYNTHETIC_CIPHERTEXT_HASH_CHANGED");

            lines.Add("P1A2_RESTART_CIPHERTEXT_HASH_MATCH=PASS");
            lines.Add("P1A2_RESTART_CIPHERTEXT_SHA256=" + ciphertextSha256);

            unprotectedPkcs8 = UnprotectCurrentUser(ciphertext);
            if (unprotectedPkcs8.Length == 0 || unprotectedPkcs8.Length > MaximumPkcs8Bytes)
                throw new InvalidDataException("SYNTHETIC_UNPROTECTED_PKCS8_SIZE_INVALID");

            var restoredPrivateKey = PrivateKeyFactory.CreateKey(unprotectedPkcs8)
                as Ed25519PrivateKeyParameters
                ?? throw new InvalidDataException("SYNTHETIC_UNPROTECTED_KEY_NOT_ED25519");
            actualPublicKey = restoredPrivateKey.GeneratePublicKey().GetEncoded();

            var keyringJson = ReadBoundedText(
                Path.Combine(root, "synthetic-keyring.json"), 64 * 1024);
            var attestationJson = ReadBoundedText(
                Path.Combine(root, "synthetic-attestation.json"), 16 * 1024);
            manifestBytes = ReadBoundedFile(
                Path.Combine(root, "synthetic-manifest.json"), 1024 * 1024);

            using var attestationDocument = JsonDocument.Parse(attestationJson);
            var attestation = attestationDocument.RootElement;
            var keyId = attestation.GetProperty("keyId").GetString()
                ?? throw new InvalidDataException("SYNTHETIC_ATTESTATION_KEY_ID_MISSING");
            var trustedKey = WindowsEd25519SignatureVerifier.ResolveTrustedKey(
                keyringJson, keyId, DateTimeOffset.UtcNow);
            trustedPublicKey = trustedKey.PublicKey.GetEncoded();
            if (!CryptographicOperations.FixedTimeEquals(actualPublicKey, trustedPublicKey))
                throw new CryptographicException("SYNTHETIC_RESTART_PUBLIC_KEY_BINDING_MISMATCH");

            lines.Add("P1A2_RESTART_DPAPI_CURRENTUSER_UNPROTECT=PASS");
            lines.Add("P1A2_RESTART_PUBLIC_KEY_BINDING=PASS");

            var parsedManifest = WindowsDeploymentManifest.Parse(manifestBytes);
            parsedManifest.VerifyArtifactFiles();
            var digest = "sha256:" +
                Convert.ToHexString(SHA256.HashData(manifestBytes)).ToLowerInvariant();
            if (!StringComparer.Ordinal.Equals(
                    attestation.GetProperty("manifestSha256").GetString(), digest))
                throw new CryptographicException("SYNTHETIC_RESTART_MANIFEST_DIGEST_MISMATCH");

            signingMessage = Encoding.UTF8.GetBytes(ManifestSigningContext + digest + "\n");
            var signer = new Ed25519Signer();
            signer.Init(true, restoredPrivateKey);
            signer.BlockUpdate(signingMessage, 0, signingMessage.Length);
            signature = signer.GenerateSignature();

            var expectedSignature = attestation.GetProperty("signature").GetString()
                ?? throw new InvalidDataException("SYNTHETIC_ATTESTATION_SIGNATURE_MISSING");
            if (!StringComparer.Ordinal.Equals(
                    Convert.ToBase64String(signature), expectedSignature))
                throw new CryptographicException("SYNTHETIC_RESTART_SIGNATURE_MISMATCH");

            _ = WindowsEd25519SignatureVerifier.VerifySignedDeploymentManifest(
                manifestBytes, attestationJson, keyringJson, DateTimeOffset.UtcNow);
            lines.Add("P1A2_RESTART_EXISTING_SIGNATURE_REPRODUCTION=PASS");
            lines.Add("P1A2_RESTART_EXISTING_VERIFIER=PASS");
            lines.Add("P1A2_RESTART_MANIFEST_AND_ARTIFACT_HASHES=PASS");

            tamperedManifest = Encoding.UTF8.GetBytes(
                Encoding.UTF8.GetString(manifestBytes).Replace(
                    "synthetic-deployment-v2", "restart-tampered-deployment-v2",
                    StringComparison.Ordinal));
            try
            {
                _ = WindowsEd25519SignatureVerifier.VerifySignedDeploymentManifest(
                    tamperedManifest, attestationJson, keyringJson, DateTimeOffset.UtcNow);
                throw new CryptographicException("SYNTHETIC_RESTART_TAMPERED_MANIFEST_ACCEPTED");
            }
            catch (InvalidDataException)
            {
                lines.Add("P1A2_RESTART_TAMPER_REJECTION=PASS");
            }

            lines.Add("P1A2_SYNTHETIC_DPAPI_ED25519_RESTART_QUALIFICATION=PASS");
            return lines;
        }
        finally
        {
            Zero(ciphertext);
            Zero(unprotectedPkcs8);
            Zero(actualPublicKey);
            Zero(trustedPublicKey);
            Zero(manifestBytes);
            Zero(signingMessage);
            Zero(signature);
            Zero(tamperedManifest);
        }
    }

    private static byte[] ReadBoundedFile(string path, int maximumBytes)
    {
        if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("SYNTHETIC_EVIDENCE_REPARSE_POINT_REJECTED");

        using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read);
        if (stream.Length <= 0 || stream.Length > maximumBytes)
            throw new InvalidDataException("SYNTHETIC_EVIDENCE_SIZE_INVALID");
        var bytes = new byte[checked((int)stream.Length)];
        stream.ReadExactly(bytes);
        return bytes;
    }

    private static string ReadBoundedText(string path, int maximumBytes)
    {
        var bytes = ReadBoundedFile(path, maximumBytes);
        try
        {
            return new UTF8Encoding(false, true).GetString(bytes);
        }
        finally
        {
            Zero(bytes);
        }
    }

    private static void ValidateQualificationDirectory(string root)
    {
        const string approvedRoot = @"C:\ProgramData\P1A2-DpapiQualification";
        var fullPath = Path.TrimEndingDirectorySeparator(Path.GetFullPath(root));
        if (!fullPath.StartsWith(approvedRoot + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
            throw new UnauthorizedAccessException("QUALIFICATION_DIRECTORY_OUTSIDE_APPROVED_ROOT");

        var directory = new DirectoryInfo(fullPath);
        if (!directory.Exists || (directory.Attributes & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("QUALIFICATION_DIRECTORY_MISSING_OR_REPARSE_POINT");
    }

    private static byte[] ProtectCurrentUser(byte[] plaintext)
    {
        var inputPointer = Marshal.AllocHGlobal(plaintext.Length);
        var output = default(DataBlob);
        try
        {
            Marshal.Copy(plaintext, 0, inputPointer, plaintext.Length);
            var input = new DataBlob { Size = plaintext.Length, Data = inputPointer };
            if (!Native.CryptProtectData(
                ref input, "MysticOS P1-A2 synthetic qualification key v1",
                IntPtr.Zero, IntPtr.Zero, IntPtr.Zero,
                CryptProtectUiForbidden, out output))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "DPAPI_CURRENTUSER_PROTECT_FAILED");

            if (output.Data == IntPtr.Zero || output.Size <= 0 || output.Size > MaximumCiphertextBytes)
                throw new InvalidDataException("SYNTHETIC_DPAPI_CIPHERTEXT_SIZE_INVALID");

            var result = new byte[output.Size];
            Marshal.Copy(output.Data, result, 0, result.Length);
            return result;
        }
        finally
        {
            ZeroNative(inputPointer, plaintext.Length);
            Marshal.FreeHGlobal(inputPointer);
            if (output.Data != IntPtr.Zero)
                _ = Native.LocalFree(output.Data);
        }
    }

    private static byte[] UnprotectCurrentUser(byte[] ciphertext)
    {
        var inputPointer = Marshal.AllocHGlobal(ciphertext.Length);
        var output = default(DataBlob);
        try
        {
            Marshal.Copy(ciphertext, 0, inputPointer, ciphertext.Length);
            var input = new DataBlob { Size = ciphertext.Length, Data = inputPointer };
            if (!Native.CryptUnprotectData(
                ref input, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero,
                CryptProtectUiForbidden, out output))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "DPAPI_CURRENTUSER_UNPROTECT_FAILED");

            if (output.Data == IntPtr.Zero || output.Size <= 0 || output.Size > MaximumPkcs8Bytes)
                throw new InvalidDataException("SYNTHETIC_UNPROTECTED_PKCS8_SIZE_INVALID");

            var result = new byte[output.Size];
            Marshal.Copy(output.Data, result, 0, result.Length);
            return result;
        }
        finally
        {
            ZeroNative(inputPointer, ciphertext.Length);
            Marshal.FreeHGlobal(inputPointer);
            if (output.Data != IntPtr.Zero)
            {
                if (output.Size > 0 && output.Size <= MaximumPkcs8Bytes)
                    ZeroNative(output.Data, output.Size);
                _ = Native.LocalFree(output.Data);
            }
        }
    }

    private static byte[] ReadBoundedCiphertext(string path)
    {
        if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("SYNTHETIC_CIPHERTEXT_REPARSE_POINT_REJECTED");

        using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read);
        if (stream.Length <= 0 || stream.Length > MaximumCiphertextBytes)
            throw new InvalidDataException("SYNTHETIC_DPAPI_CIPHERTEXT_SIZE_INVALID");

        var result = new byte[checked((int)stream.Length)];
        stream.ReadExactly(result);
        return result;
    }

    private static string EncodeEd25519SubjectPublicKeyInfoPem(byte[] rawPublicKey)
    {
        if (rawPublicKey.Length != Ed25519PublicKeyParameters.KeySize)
            throw new InvalidDataException("SYNTHETIC_ED25519_PUBLIC_KEY_SIZE_INVALID");

        var prefix = Convert.FromHexString("302a300506032b6570032100");
        var der = new byte[prefix.Length + rawPublicKey.Length];
        Buffer.BlockCopy(prefix, 0, der, 0, prefix.Length);
        Buffer.BlockCopy(rawPublicKey, 0, der, prefix.Length, rawPublicKey.Length);
        return "-----BEGIN PUBLIC KEY-----\n" +
            Convert.ToBase64String(der) +
            "\n-----END PUBLIC KEY-----\n";
    }

    private static void WriteNewBytes(string path, byte[] bytes)
    {
        using var stream = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None, 4096, FileOptions.WriteThrough);
        stream.Write(bytes);
        stream.Flush(flushToDisk: true);
    }

    private static void WriteNewText(string path, string content) =>
        WriteNewBytes(path, new UTF8Encoding(false).GetBytes(content));

    private static void Zero(byte[]? bytes)
    {
        if (bytes is not null)
            CryptographicOperations.ZeroMemory(bytes);
    }

    private static void ZeroNative(IntPtr address, int length)
    {
        if (address == IntPtr.Zero || length <= 0)
            return;
        for (var index = 0; index < length; index++)
            Marshal.WriteByte(address, index, 0);
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct DataBlob
    {
        public int Size;
        public IntPtr Data;
    }

    private static class Native
    {
        [DllImport("crypt32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CryptProtectData(
            ref DataBlob dataIn, string description, IntPtr optionalEntropy,
            IntPtr reserved, IntPtr prompt, uint flags, out DataBlob dataOut);

        [DllImport("crypt32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CryptUnprotectData(
            ref DataBlob dataIn, IntPtr description, IntPtr optionalEntropy,
            IntPtr reserved, IntPtr prompt, uint flags, out DataBlob dataOut);

        [DllImport("kernel32.dll", SetLastError = true)]
        internal static extern IntPtr LocalFree(IntPtr memory);
    }
}
