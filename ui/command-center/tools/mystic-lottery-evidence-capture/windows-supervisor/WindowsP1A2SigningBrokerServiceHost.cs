using System.Buffers.Binary;
using System.ComponentModel;
using System.IO.Pipes;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Text.Json;
using Microsoft.Win32.SafeHandles;
using Org.BouncyCastle.Asn1;
using Org.BouncyCastle.Asn1.Pkcs;
using Org.BouncyCastle.Crypto.Parameters;
using Org.BouncyCastle.Crypto.Signers;
using Org.BouncyCastle.Security;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// M2-only P1-A2 signing broker. This source implements the approved protocol
/// and custody boundary; it does not provision keys, directories, ACLs or SCM services.
/// </summary>
internal static class WindowsP1A2SigningBrokerServiceHost
{
    internal const string ServiceName = "MysticOSP1A2SigningBroker";
    private const string ExpectedIdentity = @"NT SERVICE\MysticOSP1A2SigningBroker";
    private const string KeyId = "mysticos-p1-a2-deployment-ed25519-m2-2026-01";
    private const string CustodyRoot = @"T:\MysticOS-KeyCustody";
    private const string PrivateDirectory = CustodyRoot + @"\Private";
    private const string CiphertextPath = PrivateDirectory + @"\m2-deployment-ed25519.dpapi";
    private const string TrustDirectory = @"C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust";
    private const string KeyringPath = TrustDirectory + @"\ed25519-keyring.json";
    private const int MaximumCiphertextBytes = 64 * 1024;
    private const int MaximumKeyringBytes = 64 * 1024;
    private const uint ServiceWin32OwnProcess = 0x00000010;
    private const uint ServiceStartPending = 0x00000002;
    private const uint ServiceRunning = 0x00000004;
    private const uint ServiceStopPending = 0x00000003;
    private const uint ServiceStopped = 0x00000001;
    private const uint ServiceAcceptStop = 0x00000001;
    private const uint ServiceAcceptShutdown = 0x00000004;
    private const uint ServiceControlStop = 0x00000001;
    private const uint ServiceControlShutdown = 0x00000005;
    private static readonly SecurityIdentifier SystemSid =
        new(WellKnownSidType.LocalSystemSid, null);
    private static readonly SecurityIdentifier AdministratorsSid =
        new(WellKnownSidType.BuiltinAdministratorsSid, null);
    private static readonly SecurityIdentifier BrokerSid =
        WindowsTrustAclPolicy.CreateServiceSid(ServiceName);
    private static readonly SecurityIdentifier SupervisorSid =
        WindowsTrustAclPolicy.CreateServiceSid(WindowsSupervisorServiceHost.ServiceName);
    private static readonly ServiceMainCallback ServiceMainRoot = ServiceMain;
    private static readonly HandlerExCallback HandlerRoot = Handler;
    private static readonly CancellationTokenSource StopSource = new();
    private static IntPtr statusHandle;
    private static ServiceStatus status;

    internal static int Run()
    {
        if (!OperatingSystem.IsWindows())
            return 3;

        var table = new[]
        {
            new ServiceTableEntry { Name = ServiceName, Procedure = ServiceMainRoot },
            new ServiceTableEntry { Name = null, Procedure = null }
        };
        if (!Native.StartServiceCtrlDispatcherW(table))
        {
            var error = Marshal.GetLastWin32Error();
            Console.Error.WriteLine($"P1A2_SIGNING_BROKER_DISPATCHER=FAILED:{error}");
            return error == 1063 ? 2 : 1;
        }
        return 0;
    }

    private static void ServiceMain(uint argumentCount, IntPtr arguments)
    {
        statusHandle = Native.RegisterServiceCtrlHandlerExW(ServiceName, HandlerRoot, IntPtr.Zero);
        if (statusHandle == IntPtr.Zero)
            return;

        var exitCode = 0u;
        try
        {
            SetStatus(ServiceStartPending, 0, 30_000, 1);
            VerifyBrokerIdentity();
            SetStatus(ServiceRunning, ServiceAcceptStop | ServiceAcceptShutdown, 0, 0);
            RunListenerAsync(StopSource.Token).GetAwaiter().GetResult();
        }
        catch (Exception error)
        {
            exitCode = 1;
            Console.Error.WriteLine($"P1A2_SIGNING_BROKER_STARTUP=FAILED:{error.GetType().Name}");
        }
        finally
        {
            try { SetStatus(ServiceStopped, 0, 0, exitCode); }
            catch { }
        }
    }

    private static uint Handler(uint control, uint eventType, IntPtr eventData, IntPtr context)
    {
        if (control is ServiceControlStop or ServiceControlShutdown)
        {
            try { SetStatus(ServiceStopPending, 0, 30_000, 1); } catch { }
            StopSource.Cancel();
        }
        return 0;
    }

    private static async Task RunListenerAsync(CancellationToken cancellationToken)
    {
        while (!cancellationToken.IsCancellationRequested)
        {
            using var pipe = CreatePipeServer();
            try
            {
                await pipe.WaitForConnectionAsync(cancellationToken).ConfigureAwait(false);
                await HandleConnectionAsync(pipe, cancellationToken).ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                return;
            }
            catch (IOException)
            {
                // A single failed client connection is isolated; the next connection is fresh.
            }
            catch (UnauthorizedAccessException)
            {
                // Unauthorized clients are disconnected without parsing their request.
            }
        }
    }

    private static NamedPipeServerStream CreatePipeServer()
    {
        var security = new PipeSecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new PipeAccessRule(
            SupervisorSid, PipeAccessRights.ReadWrite, AccessControlType.Allow));
        return NamedPipeServerStreamAcl.Create(
            WindowsP1A2SigningBrokerProtocol.PipeName,
            PipeDirection.InOut,
            maxNumberOfServerInstances: 1,
            PipeTransmissionMode.Byte,
            PipeOptions.Asynchronous,
            inBufferSize: 16 * 1024,
            outBufferSize: 16 * 1024,
            security,
            HandleInheritability.None);
    }

    private static async Task HandleConnectionAsync(
        NamedPipeServerStream pipe,
        CancellationToken cancellationToken)
    {
        AuthenticateSupervisorClient(pipe);
        Guid requestId = Guid.Empty;
        byte[]? manifestBytes = null;
        byte[]? response = null;
        try
        {
            var request = await WindowsP1A2SigningBrokerProtocol.ReadRequestFrameAsync(
                pipe, cancellationToken).ConfigureAwait(false);
            requestId = request.RequestId;
            manifestBytes = request.ManifestBytes;
            if (!Native.PeekNamedPipe(
                    pipe.SafePipeHandle, IntPtr.Zero, 0,
                    out _, out var trailingBytes, out _) || trailingBytes != 0)
                throw new WindowsP1A2SigningBrokerProtocol.ProtocolException("REQUEST_TRAILING_BYTES");
            var attestation = SignManifest(manifestBytes);
            response = WindowsP1A2SigningBrokerProtocol.SerializeSuccess(requestId, attestation);
        }
        catch (WindowsP1A2SigningBrokerProtocol.ProtocolException error)
        {
            response = WindowsP1A2SigningBrokerProtocol.SerializeFailure(requestId, error.Code);
        }
        catch (Exception)
        {
            response = WindowsP1A2SigningBrokerProtocol.SerializeFailure(requestId, "SIGNING_FAILED");
        }
        finally
        {
            if (manifestBytes is not null)
                CryptographicOperations.ZeroMemory(manifestBytes);
        }

        if (response is not null)
        {
            try
            {
                await WindowsP1A2SigningBrokerProtocol.WriteResponseFrameAsync(
                    pipe, response, cancellationToken).ConfigureAwait(false);
            }
            finally
            {
                CryptographicOperations.ZeroMemory(response);
            }
        }
    }

    private static void AuthenticateSupervisorClient(NamedPipeServerStream pipe)
    {
        string? clientSid = null;
        pipe.RunAsClient(() =>
        {
            using var identity = WindowsIdentity.GetCurrent();
            clientSid = identity.User?.Value;
        });
        if (!StringComparer.Ordinal.Equals(clientSid, SupervisorSid.Value))
            throw new UnauthorizedAccessException("P1A2_BROKER_CLIENT_IDENTITY_REJECTED");
        VerifyBrokerIdentity();
    }

    private static void VerifyBrokerIdentity()
    {
        using var identity = WindowsIdentity.GetCurrent();
        if (!StringComparer.OrdinalIgnoreCase.Equals(identity.Name, ExpectedIdentity) ||
            !StringComparer.Ordinal.Equals(identity.User?.Value, BrokerSid.Value))
            throw new UnauthorizedAccessException("P1A2_BROKER_SERVICE_IDENTITY_REJECTED");
    }

    private static WindowsP1A2SigningBrokerProtocol.Attestation SignManifest(byte[] manifestBytes)
    {
        // Parse before touching either the keyring or the protected private-key ciphertext.
        _ = WindowsDeploymentManifest.Parse(manifestBytes);
        var keyringJson = ReadValidatedKeyring();
        var trustedKey = WindowsEd25519SignatureVerifier.ResolveTrustedKey(
            keyringJson, KeyId, DateTimeOffset.UtcNow);
        if (!StringComparer.Ordinal.Equals(trustedKey.KeyId, KeyId) ||
            !StringComparer.Ordinal.Equals(trustedKey.Status, "active"))
            throw new InvalidDataException("P1A2_ACTIVE_HOST_KEY_REQUIRED");

        var protectedKey = ReadValidatedCiphertext();
        byte[]? pkcs8 = null;
        byte[]? signature = null;
        try
        {
            pkcs8 = UnprotectCurrentUser(protectedKey);
            var privateKeyInfo = PrivateKeyInfo.GetInstance(Asn1Object.FromByteArray(pkcs8));
            if (!StringComparer.Ordinal.Equals(
                    privateKeyInfo.PrivateKeyAlgorithm.Algorithm.Id, "1.3.101.112"))
                throw new InvalidDataException("P1A2_PRIVATE_KEY_ALGORITHM_INVALID");

            var privateKey = PrivateKeyFactory.CreateKey(privateKeyInfo) as Ed25519PrivateKeyParameters
                ?? throw new InvalidDataException("P1A2_PRIVATE_KEY_TYPE_INVALID");
            if (!CryptographicOperations.FixedTimeEquals(
                    privateKey.GeneratePublicKey().GetEncoded(),
                    trustedKey.PublicKey.GetEncoded()))
                throw new InvalidDataException("P1A2_PRIVATE_PUBLIC_KEY_MISMATCH");

            var digest = Convert.ToHexString(SHA256.HashData(manifestBytes)).ToLowerInvariant();
            var signingMessage = Encoding.UTF8.GetBytes(
                "MysticOS P1-A2 deployment manifest v2\nsha256:" + digest + "\n");
            try
            {
                var signer = new Ed25519Signer();
                signer.Init(true, privateKey);
                signer.BlockUpdate(signingMessage, 0, signingMessage.Length);
                signature = signer.GenerateSignature();
            }
            finally
            {
                CryptographicOperations.ZeroMemory(signingMessage);
            }

            return new WindowsP1A2SigningBrokerProtocol.Attestation(
                KeyId, "sha256:" + digest, Convert.ToBase64String(signature));
        }
        finally
        {
            CryptographicOperations.ZeroMemory(protectedKey);
            if (pkcs8 is not null)
                CryptographicOperations.ZeroMemory(pkcs8);
            if (signature is not null)
                CryptographicOperations.ZeroMemory(signature);
        }
    }

    private static string ReadValidatedKeyring()
    {
        ValidateNoReparsePoints(
            @"C:\", @"C:\ProgramData", @"C:\ProgramData\MysticOS",
            @"C:\ProgramData\MysticOS\LotteryEvidenceCapture", TrustDirectory);
        WindowsTrustAclPolicy.ValidateDirectory(TrustDirectory);
        WindowsTrustAclPolicy.ValidateFile(KeyringPath);
        var bytes = ReadBoundedFile(KeyringPath, MaximumKeyringBytes);
        try
        {
            return new UTF8Encoding(false, true).GetString(bytes);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(bytes);
        }
    }

    private static byte[] ReadValidatedCiphertext()
    {
        ValidateNoReparsePoints(@"T:\", CustodyRoot, PrivateDirectory);
        ValidateCustodyDirectory(CustodyRoot, FileSystemRights.Traverse);
        ValidateCustodyDirectory(PrivateDirectory, FileSystemRights.ReadAndExecute);
        ValidateCustodyFile(CiphertextPath, FileSystemRights.Read);
        return ReadBoundedFile(CiphertextPath, MaximumCiphertextBytes);
    }

    private static byte[] ReadBoundedFile(string path, int maximumBytes)
    {
        using var handle = File.OpenHandle(path, FileMode.Open, FileAccess.Read, FileShare.Read);
        using var stream = new FileStream(handle, FileAccess.Read);
        if (stream.Length is <= 0 || stream.Length > maximumBytes)
            throw new InvalidDataException("P1A2_CUSTODY_FILE_LENGTH_INVALID");
        var bytes = new byte[checked((int)stream.Length)];
        stream.ReadExactly(bytes);
        return bytes;
    }

    private static void ValidateNoReparsePoints(params string[] paths)
    {
        foreach (var path in paths)
        {
            var attributes = File.GetAttributes(path);
            if ((attributes & FileAttributes.ReparsePoint) != 0)
                throw new UnauthorizedAccessException("P1A2_PATH_REPARSE_POINT_REJECTED");
        }
    }

    private static void ValidateCustodyDirectory(string path, FileSystemRights brokerRights)
    {
        var security = new DirectoryInfo(path).GetAccessControl(
            AccessControlSections.Owner | AccessControlSections.Access);
        ValidateCustodySecurity(security, brokerRights);
    }

    private static void ValidateCustodyFile(string path, FileSystemRights brokerRights)
    {
        var security = new FileInfo(path).GetAccessControl(
            AccessControlSections.Owner | AccessControlSections.Access);
        ValidateCustodySecurity(security, brokerRights);
    }

    private static void ValidateCustodySecurity(
        FileSystemSecurity security,
        FileSystemRights brokerRights)
    {
        if (!security.AreAccessRulesProtected ||
            security.GetOwner(typeof(SecurityIdentifier)) is not SecurityIdentifier owner ||
            !owner.Equals(AdministratorsSid))
            throw new UnauthorizedAccessException("P1A2_CUSTODY_OWNER_OR_INHERITANCE_REJECTED");

        var rules = security.GetAccessRules(true, true, typeof(SecurityIdentifier));
        if (rules.Count != 3)
            throw new UnauthorizedAccessException("P1A2_CUSTODY_ACE_COUNT_REJECTED");

        var seenSystem = false;
        var seenAdministrators = false;
        var seenBroker = false;
        foreach (AuthorizationRule rule in rules)
        {
            if (rule is not FileSystemAccessRule access ||
                access.AccessControlType != AccessControlType.Allow ||
                access.IsInherited ||
                access.InheritanceFlags != InheritanceFlags.None ||
                access.PropagationFlags != PropagationFlags.None ||
                access.IdentityReference is not SecurityIdentifier sid)
                throw new UnauthorizedAccessException("P1A2_CUSTODY_ACE_SHAPE_REJECTED");

            var expectedRights = (sid.Equals(BrokerSid) ? brokerRights : FileSystemRights.FullControl)
                | FileSystemRights.Synchronize;
            if (access.FileSystemRights != expectedRights)
                throw new UnauthorizedAccessException("P1A2_CUSTODY_RIGHTS_REJECTED");

            if (sid.Equals(SystemSid) && !seenSystem) seenSystem = true;
            else if (sid.Equals(AdministratorsSid) && !seenAdministrators) seenAdministrators = true;
            else if (sid.Equals(BrokerSid) && !seenBroker) seenBroker = true;
            else throw new UnauthorizedAccessException("P1A2_CUSTODY_PRINCIPAL_REJECTED");
        }

        if (!seenSystem || !seenAdministrators || !seenBroker)
            throw new UnauthorizedAccessException("P1A2_CUSTODY_REQUIRED_PRINCIPAL_MISSING");
    }

    private static byte[] UnprotectCurrentUser(byte[] protectedBytes)
    {
        if (protectedBytes.Length is <= 0 or > MaximumCiphertextBytes)
            throw new InvalidDataException("P1A2_DPAPI_CIPHERTEXT_SIZE_INVALID");

        var inputPointer = Marshal.AllocHGlobal(protectedBytes.Length);
        Marshal.Copy(protectedBytes, 0, inputPointer, protectedBytes.Length);
        var input = new DataBlob { Length = protectedBytes.Length, Data = inputPointer };
        DataBlob output = default;
        IntPtr description = IntPtr.Zero;
        try
        {
            if (!Native.CryptUnprotectData(
                    ref input, out description, IntPtr.Zero, IntPtr.Zero,
                    IntPtr.Zero, 0x1, out output))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "P1A2_DPAPI_UNPROTECT_FAILED");
            if (output.Length is <= 0 or > 16 * 1024 || output.Data == IntPtr.Zero)
                throw new InvalidDataException("P1A2_DPAPI_PLAINTEXT_SIZE_INVALID");
            var plaintext = new byte[output.Length];
            Marshal.Copy(output.Data, plaintext, 0, output.Length);
            return plaintext;
        }
        finally
        {
            if (inputPointer != IntPtr.Zero)
            {
                Marshal.Copy(new byte[protectedBytes.Length], 0, inputPointer, protectedBytes.Length);
                Marshal.FreeHGlobal(inputPointer);
            }
            if (output.Data != IntPtr.Zero)
            {
                Marshal.Copy(new byte[output.Length], 0, output.Data, output.Length);
                _ = Native.LocalFree(output.Data);
            }
            if (description != IntPtr.Zero)
                _ = Native.LocalFree(description);
        }
    }

    private static void SetStatus(uint state, uint controlsAccepted, uint waitHint, uint checkpoint)
    {
        status = new ServiceStatus
        {
            ServiceType = ServiceWin32OwnProcess,
            CurrentState = state,
            ControlsAccepted = controlsAccepted,
            Win32ExitCode = 0,
            ServiceSpecificExitCode = 0,
            CheckPoint = checkpoint,
            WaitHint = waitHint
        };
        if (!Native.SetServiceStatus(statusHandle, ref status))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "P1A2 broker service status update failed.");
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct DataBlob
    {
        internal int Length;
        internal IntPtr Data;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct ServiceTableEntry
    {
        [MarshalAs(UnmanagedType.LPWStr)] internal string? Name;
        internal ServiceMainCallback? Procedure;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct ServiceStatus
    {
        internal uint ServiceType;
        internal uint CurrentState;
        internal uint ControlsAccepted;
        internal uint Win32ExitCode;
        internal uint ServiceSpecificExitCode;
        internal uint CheckPoint;
        internal uint WaitHint;
    }

    [UnmanagedFunctionPointer(CallingConvention.Winapi)]
    private delegate void ServiceMainCallback(uint argumentCount, IntPtr arguments);

    [UnmanagedFunctionPointer(CallingConvention.Winapi)]
    private delegate uint HandlerExCallback(uint control, uint eventType, IntPtr eventData, IntPtr context);

    private static class Native
    {
        [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool StartServiceCtrlDispatcherW([In] ServiceTableEntry[] serviceTable);

        [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
        internal static extern IntPtr RegisterServiceCtrlHandlerExW(
            string serviceName, HandlerExCallback callback, IntPtr context);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool SetServiceStatus(IntPtr serviceStatusHandle, ref ServiceStatus serviceStatus);

        [DllImport("crypt32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CryptUnprotectData(
            ref DataBlob input, out IntPtr description, IntPtr optionalEntropy,
            IntPtr reserved, IntPtr prompt, uint flags, out DataBlob output);

        [DllImport("kernel32.dll")]
        internal static extern IntPtr LocalFree(IntPtr memory);

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool PeekNamedPipe(
            SafePipeHandle pipe, IntPtr buffer, uint bufferSize,
            out uint bytesRead, out uint totalBytesAvailable, out uint bytesLeftThisMessage);
    }
}
