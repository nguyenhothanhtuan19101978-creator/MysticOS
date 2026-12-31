using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Security.Principal;
using Microsoft.Win32;
using Microsoft.Win32.SafeHandles;

namespace MysticOS.P1A2.SigningQualification;

internal static class IdentityBoundaryProbe
{
    private const int MaximumCiphertextBytes = 64 * 1024;
    private const int MaximumPlaintextBytes = 16 * 1024;
    private const int NteBadKeyState = unchecked((int)0x8009000B);
    private const uint CryptProtectUiForbidden = 0x00000001;
    internal const string QualificationRoot = @"C:\ProgramData\P1A2-DpapiQualification";

    internal static int RunWorker(string protectedCiphertextPath, string ciphertextBase64, string expectedSha256)
    {
        byte[]? ciphertext = null;
        try
        {
            ciphertext = DecodeAndValidateCiphertext(ciphertextBase64, expectedSha256);
            ValidateProtectedPath(protectedCiphertextPath);

            using var identity = WindowsIdentity.GetCurrent();
            var expectedIdentity = Environment.MachineName + @"\MysticLotteryWorker";
            if (!StringComparer.OrdinalIgnoreCase.Equals(identity.Name, expectedIdentity))
                throw new UnauthorizedAccessException("WORKER_QUALIFICATION_IDENTITY_MISMATCH");

            var principal = new WindowsPrincipal(identity);
            var usersSid = new SecurityIdentifier(WellKnownSidType.BuiltinUsersSid, null);
            var administratorsSid = new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null);
            if (!principal.IsInRole(usersSid) || principal.IsInRole(administratorsSid))
                throw new UnauthorizedAccessException("WORKER_QUALIFICATION_TOKEN_NOT_STANDARD_USER");

            ValidateCurrentUserProfile(identity);
            RequireCurrentUserDpapiDenial(ciphertext);
            RequireCiphertextReadDenied(protectedCiphertextPath);

            Console.WriteLine("P1A2_WORKER_IDENTITY=PASS");
            Console.WriteLine("P1A2_WORKER_TOKEN_STANDARD_USER=PASS");
            Console.WriteLine("P1A2_WORKER_PROFILE_HIVE=PASS");
            Console.WriteLine("P1A2_WORKER_DPAPI_CURRENTUSER_DENIAL=PASS");
            Console.WriteLine("P1A2_WORKER_CIPHERTEXT_READ_DENIAL=PASS");
            Console.WriteLine("P1A2_WORKER_IDENTITY_BOUNDARY_QUALIFICATION=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                "P1A2_WORKER_IDENTITY_BOUNDARY_QUALIFICATION=FAIL;ERROR_TYPE=" +
                error.GetType().Name + ";HRESULT=0x" + error.HResult.ToString("X8"));
            return 1;
        }
        finally
        {
            Zero(ciphertext);
        }
    }

    internal static IReadOnlyList<string> RunService(
        string role,
        string expectedIdentity,
        string protectedCiphertextPath,
        string ciphertextBase64,
        string expectedSha256)
    {
        byte[]? ciphertext = null;
        try
        {
            ciphertext = DecodeAndValidateCiphertext(ciphertextBase64, expectedSha256);
            ValidateProtectedPath(protectedCiphertextPath);

            using var identity = WindowsIdentity.GetCurrent();
            if (!StringComparer.OrdinalIgnoreCase.Equals(identity.Name, expectedIdentity))
                throw new UnauthorizedAccessException("SERVICE_QUALIFICATION_IDENTITY_MISMATCH");

            var principal = new WindowsPrincipal(identity);
            var administratorsSid = new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null);
            if (principal.IsInRole(administratorsSid))
                throw new UnauthorizedAccessException("SERVICE_QUALIFICATION_TOKEN_IS_ADMINISTRATOR");

            ValidateCurrentUserProfile(identity);

            if (StringComparer.Ordinal.Equals(role, "supervisor"))
            {
                RequireCurrentUserDpapiDenial(ciphertext);
                RequireCiphertextReadDenied(protectedCiphertextPath);
                return new[]
                {
                    "P1A2_SUPERVISOR_IDENTITY=PASS",
                    "P1A2_SUPERVISOR_NON_ADMIN_TOKEN=PASS",
                    "P1A2_SUPERVISOR_PROFILE_HIVE=PASS",
                    "P1A2_SUPERVISOR_DPAPI_CURRENTUSER_DENIAL=PASS",
                    "P1A2_SUPERVISOR_CIPHERTEXT_READ_DENIAL=PASS",
                    "P1A2_SUPERVISOR_IDENTITY_BOUNDARY_QUALIFICATION=PASS"
                };
            }

            if (StringComparer.Ordinal.Equals(role, "broker"))
            {
                RequireCurrentUserDpapiSuccess(ciphertext);
                RequireCiphertextReadAllowed(protectedCiphertextPath, expectedSha256);
                return new[]
                {
                    "P1A2_BROKER_IDENTITY=PASS",
                    "P1A2_BROKER_NON_ADMIN_TOKEN=PASS",
                    "P1A2_BROKER_PROFILE_HIVE=PASS",
                    "P1A2_BROKER_DPAPI_CURRENTUSER_UNPROTECT=PASS",
                    "P1A2_BROKER_CIPHERTEXT_READ=PASS",
                    "P1A2_BROKER_IDENTITY_BOUNDARY_QUALIFICATION=PASS"
                };
            }

            throw new ArgumentException("IDENTITY_BOUNDARY_ROLE_INVALID");
        }
        finally
        {
            Zero(ciphertext);
        }
    }

    private static byte[] DecodeAndValidateCiphertext(string ciphertextBase64, string expectedSha256)
    {
        if (expectedSha256.Length != 64)
            throw new ArgumentException("IDENTITY_BOUNDARY_EXPECTED_SHA256_INVALID");

        byte[] expectedHash;
        try
        {
            expectedHash = Convert.FromHexString(expectedSha256);
        }
        catch (FormatException error)
        {
            throw new ArgumentException("IDENTITY_BOUNDARY_EXPECTED_SHA256_INVALID", error);
        }

        var ciphertext = Convert.FromBase64String(ciphertextBase64);
        if (ciphertext.Length == 0 || ciphertext.Length > MaximumCiphertextBytes)
        {
            Zero(ciphertext);
            throw new InvalidDataException("IDENTITY_BOUNDARY_CIPHERTEXT_SIZE_INVALID");
        }

        var actualHash = SHA256.HashData(ciphertext);
        var matches = CryptographicOperations.FixedTimeEquals(expectedHash, actualHash);
        Zero(expectedHash);
        Zero(actualHash);
        if (!matches)
        {
            Zero(ciphertext);
            throw new CryptographicException("IDENTITY_BOUNDARY_CIPHERTEXT_HASH_MISMATCH");
        }

        return ciphertext;
    }

    private static void ValidateProtectedPath(string path)
    {
        if (!Path.IsPathFullyQualified(path))
            throw new UnauthorizedAccessException("IDENTITY_BOUNDARY_PATH_NOT_ABSOLUTE");

        var fullPath = Path.GetFullPath(path);
        var root = Path.TrimEndingDirectorySeparator(Path.GetFullPath(IdentityBoundaryProbe.QualificationRoot)) +
            Path.DirectorySeparatorChar;
        if (!fullPath.StartsWith(root, StringComparison.OrdinalIgnoreCase))
            throw new UnauthorizedAccessException("IDENTITY_BOUNDARY_PATH_OUTSIDE_QUALIFICATION_ROOT");
    }

    private static void ValidateCurrentUserProfile(WindowsIdentity identity)
    {
        var sid = identity.User?.Value
            ?? throw new UnauthorizedAccessException("CURRENT_IDENTITY_SID_MISSING");

        using var profileHive = Registry.Users.OpenSubKey(sid, writable: false);
        if (profileHive is null)
            throw new InvalidOperationException("CURRENTUSER_PROFILE_HIVE_NOT_LOADED");

        using var profileKey = Registry.LocalMachine.OpenSubKey(
            @"SOFTWARE\Microsoft\Windows NT\CurrentVersion\ProfileList\" + sid,
            writable: false);
        var profilePath = profileKey?.GetValue("ProfileImagePath") as string;
        if (string.IsNullOrWhiteSpace(profilePath) ||
            !Directory.Exists(Environment.ExpandEnvironmentVariables(profilePath)))
            throw new InvalidOperationException("CURRENTUSER_PROFILE_DIRECTORY_MISSING");
    }

    private static void RequireCurrentUserDpapiDenial(byte[] ciphertext)
    {
        var succeeded = TryUnprotect(ciphertext, out var plaintext, out var error);
        if (succeeded)
        {
            Zero(plaintext);
            throw new CryptographicException("CURRENTUSER_DPAPI_UNPROTECT_UNEXPECTEDLY_SUCCEEDED");
        }

        if (error != NteBadKeyState)
            throw new Win32Exception(error, "CURRENTUSER_DPAPI_DENIAL_UNEXPECTED_ERROR");
    }

    private static void RequireCurrentUserDpapiSuccess(byte[] ciphertext)
    {
        if (!TryUnprotect(ciphertext, out var plaintext, out var error))
            throw new Win32Exception(error, "BROKER_CURRENTUSER_DPAPI_UNPROTECT_FAILED");

        try
        {
            if (plaintext.Length == 0 || plaintext.Length > MaximumPlaintextBytes)
                throw new InvalidDataException("BROKER_CURRENTUSER_DPAPI_PLAINTEXT_SIZE_INVALID");
        }
        finally
        {
            Zero(plaintext);
        }
    }

    private static bool TryUnprotect(byte[] ciphertext, out byte[] plaintext, out int error)
    {
        var inputPointer = Marshal.AllocHGlobal(ciphertext.Length);
        var output = default(DataBlob);
        plaintext = Array.Empty<byte>();
        error = 0;
        try
        {
            Marshal.Copy(ciphertext, 0, inputPointer, ciphertext.Length);
            var input = new DataBlob { Size = ciphertext.Length, Data = inputPointer };
            if (!Native.CryptUnprotectData(
                ref input, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero,
                CryptProtectUiForbidden, out output))
            {
                error = Marshal.GetLastWin32Error();
                return false;
            }

            if (output.Data == IntPtr.Zero || output.Size <= 0 || output.Size > MaximumPlaintextBytes)
                throw new InvalidDataException("CURRENTUSER_DPAPI_PLAINTEXT_SIZE_INVALID");

            plaintext = new byte[output.Size];
            Marshal.Copy(output.Data, plaintext, 0, plaintext.Length);
            return true;
        }
        finally
        {
            ZeroNative(inputPointer, ciphertext.Length);
            Marshal.FreeHGlobal(inputPointer);
            if (output.Data != IntPtr.Zero)
            {
                if (output.Size > 0 && output.Size <= MaximumPlaintextBytes)
                    ZeroNative(output.Data, output.Size);
                _ = Native.LocalFree(output.Data);
            }
        }
    }

    private static void RequireCiphertextReadDenied(string path)
    {
        var accessDenied = false;
        try
        {
            using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read);
        }
        catch (UnauthorizedAccessException)
        {
            accessDenied = true;
        }
        catch (IOException error) when ((error.HResult & 0xFFFF) == 5)
        {
            accessDenied = true;
        }

        if (!accessDenied)
            throw new UnauthorizedAccessException("PROTECTED_CIPHERTEXT_READ_UNEXPECTEDLY_ALLOWED");
    }

    private static void RequireCiphertextReadAllowed(string path, string expectedSha256)
    {
        if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("PROTECTED_CIPHERTEXT_REPARSE_POINT_REJECTED");

        var bytes = File.ReadAllBytes(path);
        try
        {
            var actual = Convert.ToHexString(SHA256.HashData(bytes));
            if (!StringComparer.OrdinalIgnoreCase.Equals(actual, expectedSha256))
                throw new CryptographicException("BROKER_PROTECTED_CIPHERTEXT_HASH_MISMATCH");
        }
        finally
        {
            Zero(bytes);
        }
    }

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
        internal static extern bool CryptUnprotectData(
            ref DataBlob dataIn, IntPtr description, IntPtr optionalEntropy,
            IntPtr reserved, IntPtr prompt, uint flags, out DataBlob dataOut);

        [DllImport("kernel32.dll", SetLastError = true)]
        internal static extern IntPtr LocalFree(IntPtr memory);
    }
}

internal static class IdentityBoundaryService
{
    private const uint ServiceWin32OwnProcess = 0x00000010;
    private const uint ServiceStartPending = 0x00000002;
    private const uint ServiceRunning = 0x00000004;
    private const uint ServiceStopped = 0x00000001;
    private const uint ErrorServiceSpecificError = 1066;

    private static readonly ServiceMainCallback ServiceMainRoot = ServiceMain;
    private static readonly HandlerExCallback HandlerRoot = Handler;
    private static string serviceName = string.Empty;
    private static string expectedIdentity = string.Empty;
    private static string role = string.Empty;
    private static string protectedCiphertextPath = string.Empty;
    private static string ciphertextBase64 = string.Empty;
    private static string expectedSha256 = string.Empty;
    private static string resultPath = string.Empty;
    private static IntPtr statusHandle;

    internal static int Run(
        string requestedRole,
        string path,
        string encodedCiphertext,
        string sha256,
        string resultFilePath)
    {
        if (!OperatingSystem.IsWindows())
            return 3;

        if (StringComparer.Ordinal.Equals(requestedRole, "supervisor"))
        {
            role = requestedRole;
            serviceName = "MysticOSSupervisor";
            expectedIdentity = @"NT SERVICE\MysticOSSupervisor";
        }
        else if (StringComparer.Ordinal.Equals(requestedRole, "broker"))
        {
            role = requestedRole;
            serviceName = "MysticOSP1A2SigningBroker";
            expectedIdentity = @"NT SERVICE\MysticOSP1A2SigningBroker";
        }
        else
        {
            return 2;
        }

        protectedCiphertextPath = Path.GetFullPath(path);
        ciphertextBase64 = encodedCiphertext;
        expectedSha256 = sha256;
        resultPath = Path.GetFullPath(resultFilePath);
        if (!IdentityBoundaryResultSecurity.IsExpectedResultPath(role, resultPath))
            return 2;

        var table = new[]
        {
            new ServiceTableEntry { Name = serviceName, Procedure = ServiceMainRoot },
            new ServiceTableEntry { Name = null, Procedure = null }
        };

        if (Native.StartServiceCtrlDispatcherW(table))
            return 0;

        var error = Marshal.GetLastWin32Error();
        return error == 1063 ? 2 : 1;
    }

    private static void ServiceMain(uint argumentCount, IntPtr arguments)
    {
        statusHandle = Native.RegisterServiceCtrlHandlerExW(serviceName, HandlerRoot, IntPtr.Zero);
        if (statusHandle == IntPtr.Zero)
            return;

        var exitCode = 0u;
        try
        {
            SetStatus(ServiceStartPending, 0, 0, 30_000, 1);
            SetStatus(ServiceRunning, 0, 0, 0, 0);
            var result = IdentityBoundaryProbe.RunService(
                role, expectedIdentity, protectedCiphertextPath, ciphertextBase64, expectedSha256);
            WriteResult(result);
        }
        catch (Exception error)
        {
            exitCode = 1;
            try
            {
                WriteResult(new[]
                {
                    "P1A2_" + role.ToUpperInvariant() + "_IDENTITY_BOUNDARY_QUALIFICATION=FAIL",
                    "ERROR_TYPE=" + error.GetType().Name,
                    "HRESULT=0x" + error.HResult.ToString("X8"),
                    "ERROR=" + error.Message
                });
            }
            catch
            {
                // The SCM status remains the fallback failure signal.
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
                // SCM owns service failure reporting if status cannot be updated.
            }
        }
    }

    private static uint Handler(uint control, uint eventType, IntPtr eventData, IntPtr context) => 0;

    private static void WriteResult(IEnumerable<string> lines)
    {
        var directory = Path.GetDirectoryName(resultPath)
            ?? throw new InvalidOperationException("IDENTITY_BOUNDARY_RESULT_DIRECTORY_MISSING");
        if (!Directory.Exists(directory))
            throw new DirectoryNotFoundException("IDENTITY_BOUNDARY_RESULT_DIRECTORY_MISSING");

        using var stream = IdentityBoundaryResultSecurity.CreateResultFile(resultPath, role);
        using var writer = new StreamWriter(stream, new System.Text.UTF8Encoding(false));
        foreach (var line in lines)
            writer.WriteLine(line);
        writer.Flush();
        stream.Flush(flushToDisk: true);
    }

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

internal static class IdentityBoundaryResultSecurity
{
    private const string BrokerSid = "S-1-5-80-2719026870-3788600288-1021925581-2228726692-3149409368";
    private const string SupervisorSid = "S-1-5-80-1981394911-4285399649-182206739-3858481678-1332187504";
    private const uint GenericWrite = 0x40000000;
    private const uint FileShareRead = 0x00000001;
    private const uint CreateNew = 1;
    private const uint CreateAlways = 2;
    private const uint OpenExisting = 3;
    private const uint TruncateExisting = 5;
    private const uint FileAttributeNormal = 0x00000080;
    private const uint OwnerSecurityInformation = 0x00000001;
    private const uint DaclSecurityInformation = 0x00000004;
    private const uint ProtectedDaclSecurityInformation = 0x80000000;
    private const uint SecurityDescriptorRevision = 1;
    private const uint ScManagerConnect = 0x0001;
    private const uint ServiceQueryStatus = 0x0004;
    private const uint ServiceStopped = 0x00000001;
    private const int ErrorInsufficientBuffer = 122;

    internal static bool IsExpectedResultPath(string role, string resultPath)
    {
        if (!StringComparer.Ordinal.Equals(role, "broker") &&
            !StringComparer.Ordinal.Equals(role, "supervisor"))
            return false;

        var folder = StringComparer.Ordinal.Equals(role, "broker") ? "Broker" : "Supervisor";
        var file = StringComparer.Ordinal.Equals(role, "broker")
            ? "broker.result.txt"
            : "supervisor.result.txt";
        var full = Path.GetFullPath(resultPath);
        var leafDirectory = Path.GetDirectoryName(full);
        var resultsDirectory = leafDirectory is null ? null : Path.GetDirectoryName(leafDirectory);
        return StringComparer.OrdinalIgnoreCase.Equals(Path.GetFileName(full), file) &&
            StringComparer.OrdinalIgnoreCase.Equals(Path.GetFileName(leafDirectory), folder) &&
            StringComparer.OrdinalIgnoreCase.Equals(Path.GetFileName(resultsDirectory), "Results-v2") &&
            resultsDirectory is not null &&
            Path.GetDirectoryName(resultsDirectory) is string qualificationRoot &&
            StringComparer.OrdinalIgnoreCase.Equals(
                Path.GetDirectoryName(qualificationRoot),
                Path.GetFullPath(IdentityBoundaryProbe.QualificationRoot)) &&
            Path.GetFileName(qualificationRoot).StartsWith(
                "IdentityBoundary-", StringComparison.OrdinalIgnoreCase);
    }

    internal static FileStream CreateResultFile(string resultPath, string role)
    {
        if (!IsExpectedResultPath(role, resultPath))
            throw new UnauthorizedAccessException("IDENTITY_RESULT_PATH_INVALID");

        var sid = GetServiceSid(role);
        var descriptor = CreateSecurityDescriptor(FileDacl(sid));
        try
        {
            var attributes = new SecurityAttributes
            {
                Length = Marshal.SizeOf<SecurityAttributes>(),
                SecurityDescriptor = descriptor,
                InheritHandle = false
            };
            var handle = Native.CreateFileW(
                resultPath,
                GenericWrite,
                FileShareRead,
                ref attributes,
                CreateNew,
                FileAttributeNormal,
                IntPtr.Zero);
            if (handle.IsInvalid)
            {
                var error = Marshal.GetLastWin32Error();
                handle.Dispose();
                throw new Win32Exception(error, "IDENTITY_RESULT_CREATE_FAILED");
            }

            return new FileStream(handle, FileAccess.Write);
        }
        finally
        {
            _ = Native.LocalFree(descriptor);
        }
    }

    internal static int Prepare(string qualificationDirectory)
    {
        return RunGuarded(() =>
        {
            EnsureAdministrator();
            var root = ValidateQualificationDirectory(qualificationDirectory);
            var resultsRoot = Path.Combine(root, "Results-v2");
            EnsureDirectoryWithSecurity(resultsRoot, ResultsRootDacl());
            EnsureDirectoryWithSecurity(Path.Combine(resultsRoot, "Broker"), RoleDirectoryDacl("broker"));
            EnsureDirectoryWithSecurity(Path.Combine(resultsRoot, "Supervisor"), RoleDirectoryDacl("supervisor"));

            RequireSddl(resultsRoot, ResultsRootDacl());
            RequireSddl(Path.Combine(resultsRoot, "Broker"), RoleDirectoryDacl("broker"));
            RequireSddl(Path.Combine(resultsRoot, "Supervisor"), RoleDirectoryDacl("supervisor"));
            Console.WriteLine("P1A2_IDENTITY_RESULT_DIRECTORIES=PASS");
            Console.WriteLine("P1A2_IDENTITY_RESULT_DACL_POLICY=PASS");
        }, "P1A2_IDENTITY_RESULT_PREPARATION=PASS");
    }

    internal static int SealAll(string qualificationDirectory)
    {
        return RunGuarded(() =>
        {
            EnsureAdministrator();
            var root = ValidateQualificationDirectory(qualificationDirectory);
            var resultsRoot = Path.Combine(root, "Results-v2");
            var brokerDirectory = Path.Combine(resultsRoot, "Broker");
            var supervisorDirectory = Path.Combine(resultsRoot, "Supervisor");
            var brokerPath = Path.Combine(brokerDirectory, "broker.result.txt");
            var supervisorPath = Path.Combine(supervisorDirectory, "supervisor.result.txt");
            var manifestPath = Path.Combine(resultsRoot, "sealed-results.sha256");

            RequireServiceStopped("MysticOSP1A2SigningBroker");
            RequireServiceStopped("MysticOSSupervisor");
            RequireSddl(resultsRoot, ResultsRootDacl());
            RequireSddl(brokerDirectory, RoleDirectoryDacl("broker"));
            RequireSddl(supervisorDirectory, RoleDirectoryDacl("supervisor"));
            RequireResultDaclOrSealed(brokerPath, "broker");
            RequireResultDaclOrSealed(supervisorPath, "supervisor");

            SealResultFile(brokerPath, "broker");
            SealResultFile(supervisorPath, "supervisor");

            var brokerHash = HashFile(brokerPath);
            var supervisorHash = HashFile(supervisorPath);
            WriteSealedManifest(manifestPath, brokerHash, supervisorHash);
            RequireSddl(manifestPath, SealedDacl());

            Console.WriteLine("broker.result.txt SHA256=" + brokerHash);
            Console.WriteLine("supervisor.result.txt SHA256=" + supervisorHash);
            Console.WriteLine("sealed-results.sha256=" + manifestPath);
            Console.WriteLine("P1A2_IDENTITY_RESULT_FILES_SEALED=PASS");
            Console.WriteLine("P1A2_IDENTITY_RESULT_HASH_MANIFEST=PASS");
        }, "P1A2_IDENTITY_RESULT_SEAL=PASS");
    }

    private static int RunGuarded(Action action, string successMarker)
    {
        try
        {
            action();
            Console.WriteLine(successMarker);
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                "P1A2_IDENTITY_RESULT_SECURITY=FAIL;ERROR_TYPE=" +
                error.GetType().Name + ";HRESULT=0x" + error.HResult.ToString("X8"));
            return 1;
        }
    }

    private static string ValidateQualificationDirectory(string path)
    {
        if (!Path.IsPathFullyQualified(path))
            throw new UnauthorizedAccessException("IDENTITY_QUALIFICATION_ROOT_NOT_ABSOLUTE");

        var full = Path.GetFullPath(path);
        var expectedParent = Path.GetFullPath(IdentityBoundaryProbe.QualificationRoot);
        if (!Directory.Exists(full) ||
            !StringComparer.OrdinalIgnoreCase.Equals(Path.GetDirectoryName(full), expectedParent) ||
            !Path.GetFileName(full).StartsWith("IdentityBoundary-", StringComparison.OrdinalIgnoreCase))
            throw new UnauthorizedAccessException("IDENTITY_QUALIFICATION_ROOT_INVALID");

        RequireNotReparsePoint(expectedParent);
        RequireNotReparsePoint(full);
        return full;
    }

    private static void EnsureAdministrator()
    {
        using var identity = WindowsIdentity.GetCurrent();
        var principal = new WindowsPrincipal(identity);
        var administratorsSid = new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null);
        if (!principal.IsInRole(administratorsSid))
            throw new UnauthorizedAccessException("IDENTITY_RESULT_OPERATION_REQUIRES_ADMINISTRATORS");
    }

    private static string GetServiceSid(string role) => role switch
    {
        "broker" => BrokerSid,
        "supervisor" => SupervisorSid,
        _ => throw new ArgumentException("IDENTITY_RESULT_ROLE_INVALID", nameof(role))
    };

    private static string ResultsRootDacl() =>
        "O:BAD:P(A;;FA;;;SY)(A;;FA;;;BA)(A;;0x20;;;" + BrokerSid +
        ")(A;;0x20;;;" + SupervisorSid + ")";

    private static string RoleDirectoryDacl(string role)
    {
        var sid = GetServiceSid(role);
        return "O:BAD:P(A;;FA;;;SY)(A;;FA;;;BA)(A;;0x22;;;" + sid + ")";
    }

    private static string FileDacl(string sid) =>
        "O:" + sid + "D:P(A;;FA;;;SY)(A;;FA;;;BA)(A;;0x120116;;;" + sid + ")";

    private static string SealedDacl() => "O:BAD:P(A;;FA;;;SY)(A;;FA;;;BA)";

    private static void EnsureDirectoryWithSecurity(string path, string sddl)
    {
        if (Directory.Exists(path))
        {
            RequireSddl(path, sddl);
            return;
        }
        if (File.Exists(path))
            throw new IOException("IDENTITY_RESULT_DIRECTORY_PATH_OCCUPIED");
        CreateDirectoryWithSecurity(path, sddl);
        RequireSddl(path, sddl);
    }

    private static void CreateDirectoryWithSecurity(string path, string sddl)
    {
        var descriptor = CreateSecurityDescriptor(sddl);
        try
        {
            var attributes = new SecurityAttributes
            {
                Length = Marshal.SizeOf<SecurityAttributes>(),
                SecurityDescriptor = descriptor,
                InheritHandle = false
            };
            if (!Native.CreateDirectoryW(path, ref attributes))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "IDENTITY_RESULT_DIRECTORY_CREATE_FAILED");
        }
        finally
        {
            _ = Native.LocalFree(descriptor);
        }
    }

    private static IntPtr CreateSecurityDescriptor(string sddl)
    {
        if (!Native.ConvertStringSecurityDescriptorToSecurityDescriptorW(
            sddl, SecurityDescriptorRevision, out var descriptor, out _))
            throw new Win32Exception(
                Marshal.GetLastWin32Error(),
                "IDENTITY_RESULT_SECURITY_DESCRIPTOR_INVALID");
        return descriptor;
    }

    private static void RequireSddl(string path, string expected)
    {
        RequireNotReparsePoint(path);
        var actual = ReadSddl(path);
        var canonicalExpected = CanonicalizeSddl(expected);
        if (!StringComparer.Ordinal.Equals(actual, canonicalExpected))
            throw new UnauthorizedAccessException("IDENTITY_RESULT_SECURITY_DESCRIPTOR_MISMATCH");
    }

    private static bool HasSddl(string path, string expected) =>
        StringComparer.Ordinal.Equals(ReadSddl(path), CanonicalizeSddl(expected));

    private static string CanonicalizeSddl(string sddl)
    {
        var descriptor = CreateSecurityDescriptor(sddl);
        try
        {
            var information = OwnerSecurityInformation | DaclSecurityInformation;
            if (!Native.ConvertSecurityDescriptorToStringSecurityDescriptorW(
                descriptor,
                SecurityDescriptorRevision,
                information,
                out var text,
                out _))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(),
                    "IDENTITY_RESULT_SDDL_CANONICALIZATION_FAILED");
            try
            {
                return Marshal.PtrToStringUni(text)
                    ?? throw new InvalidDataException("IDENTITY_RESULT_SDDL_EMPTY");
            }
            finally
            {
                _ = Native.LocalFree(text);
            }
        }
        finally
        {
            _ = Native.LocalFree(descriptor);
        }
    }

    private static string ReadSddl(string path)
    {
        var information = OwnerSecurityInformation | DaclSecurityInformation;
        _ = Native.GetFileSecurityW(path, information, IntPtr.Zero, 0, out var required);
        var error = Marshal.GetLastWin32Error();
        if (required == 0 || error != ErrorInsufficientBuffer)
            throw new Win32Exception(error, "IDENTITY_RESULT_SECURITY_DESCRIPTOR_READ_FAILED");

        var buffer = Marshal.AllocHGlobal(checked((int)required));
        try
        {
            if (!Native.GetFileSecurityW(path, information, buffer, required, out _))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(),
                    "IDENTITY_RESULT_SECURITY_DESCRIPTOR_READ_FAILED");

            if (!Native.ConvertSecurityDescriptorToStringSecurityDescriptorW(
                buffer,
                SecurityDescriptorRevision,
                information,
                out var text,
                out _))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(),
                    "IDENTITY_RESULT_SDDL_CONVERSION_FAILED");

            try
            {
                return Marshal.PtrToStringUni(text)
                    ?? throw new InvalidDataException("IDENTITY_RESULT_SDDL_EMPTY");
            }
            finally
            {
                _ = Native.LocalFree(text);
            }
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void RequireNotReparsePoint(string path)
    {
        var attributes = File.GetAttributes(path);
        if ((attributes & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("IDENTITY_RESULT_REPARSE_POINT_REJECTED");
    }

    private static void RequireResultDaclOrSealed(string path, string role)
    {
        if (!File.Exists(path))
            throw new FileNotFoundException("IDENTITY_RESULT_FILE_MISSING", path);

        RequireNotReparsePoint(path);
        var expected = FileDacl(GetServiceSid(role));
        var sealedDacl = SealedDacl();
        if (!HasSddl(path, expected) && !HasSddl(path, sealedDacl))
            throw new UnauthorizedAccessException("IDENTITY_RESULT_FILE_DACL_UNEXPECTED");
    }

    private static void SealResultFile(string path, string role)
    {
        if (HasSddl(path, SealedDacl()))
            return;

        var descriptor = CreateSecurityDescriptor(SealedDacl());
        try
        {
            var information = OwnerSecurityInformation |
                DaclSecurityInformation |
                ProtectedDaclSecurityInformation;
            if (!Native.SetFileSecurityW(path, information, descriptor))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(),
                    "IDENTITY_RESULT_FILE_SEAL_FAILED");
        }
        finally
        {
            _ = Native.LocalFree(descriptor);
        }

        RequireSddl(path, SealedDacl());
    }

    private static string HashFile(string path)
    {
        var bytes = File.ReadAllBytes(path);
        try
        {
            return Convert.ToHexString(SHA256.HashData(bytes));
        }
        finally
        {
            CryptographicOperations.ZeroMemory(bytes);
        }
    }

    private static void WriteSealedManifest(string path, string brokerHash, string supervisorHash)
    {
        var manifestSddl = SealedDacl();
        var creation = File.Exists(path) ? TruncateExisting : CreateNew;
        if (File.Exists(path))
            RequireSddl(path, manifestSddl);

        var descriptor = CreateSecurityDescriptor(manifestSddl);
        try
        {
            var attributes = new SecurityAttributes
            {
                Length = Marshal.SizeOf<SecurityAttributes>(),
                SecurityDescriptor = descriptor,
                InheritHandle = false
            };
            var handle = Native.CreateFileW(
                path,
                GenericWrite,
                FileShareRead,
                ref attributes,
                creation,
                FileAttributeNormal,
                IntPtr.Zero);
            if (handle.IsInvalid)
            {
                var error = Marshal.GetLastWin32Error();
                handle.Dispose();
                throw new Win32Exception(error, "IDENTITY_RESULT_MANIFEST_CREATE_FAILED");
            }

            using var stream = new FileStream(handle, FileAccess.Write);
            using var writer = new StreamWriter(stream, new System.Text.UTF8Encoding(false));
            writer.WriteLine("P1A2 identity-boundary result evidence SHA-256");
            writer.WriteLine("broker.result.txt SHA256=" + brokerHash);
            writer.WriteLine("supervisor.result.txt SHA256=" + supervisorHash);
            writer.Flush();
            stream.Flush(flushToDisk: true);
        }
        finally
        {
            _ = Native.LocalFree(descriptor);
        }
    }

    private static void RequireServiceStopped(string serviceName)
    {
        var manager = Native.OpenSCManagerW(null, null, ScManagerConnect);
        if (manager == IntPtr.Zero)
            throw new Win32Exception(Marshal.GetLastWin32Error(), "IDENTITY_RESULT_SCM_OPEN_FAILED");

        try
        {
            var service = Native.OpenServiceW(manager, serviceName, ServiceQueryStatus);
            if (service == IntPtr.Zero)
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(),
                    "IDENTITY_RESULT_SERVICE_QUERY_OPEN_FAILED");

            try
            {
                if (!Native.QueryServiceStatus(service, out var status))
                    throw new Win32Exception(
                        Marshal.GetLastWin32Error(),
                        "IDENTITY_RESULT_SERVICE_STATUS_QUERY_FAILED");
                if (status.CurrentState != ServiceStopped)
                    throw new InvalidOperationException("IDENTITY_RESULT_SERVICE_NOT_STOPPED");
            }
            finally
            {
                _ = Native.CloseServiceHandle(service);
            }
        }
        finally
        {
            _ = Native.CloseServiceHandle(manager);
        }
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct SecurityAttributes
    {
        public int Length;
        public IntPtr SecurityDescriptor;
        [MarshalAs(UnmanagedType.Bool)]
        public bool InheritHandle;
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
        [DllImport("advapi32.dll", EntryPoint = "ConvertStringSecurityDescriptorToSecurityDescriptorW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool ConvertStringSecurityDescriptorToSecurityDescriptorW(
            string stringSecurityDescriptor,
            uint stringSDRevision,
            out IntPtr securityDescriptor,
            out uint securityDescriptorSize);

        [DllImport("advapi32.dll", EntryPoint = "ConvertSecurityDescriptorToStringSecurityDescriptorW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool ConvertSecurityDescriptorToStringSecurityDescriptorW(
            IntPtr securityDescriptor,
            uint stringSDRevision,
            uint securityInformation,
            out IntPtr stringSecurityDescriptor,
            out uint stringSecurityDescriptorLen);

        [DllImport("advapi32.dll", EntryPoint = "GetFileSecurityW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetFileSecurityW(
            string fileName,
            uint requestedInformation,
            IntPtr securityDescriptor,
            uint length,
            out uint lengthNeeded);

        [DllImport("advapi32.dll", EntryPoint = "SetFileSecurityW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool SetFileSecurityW(
            string fileName,
            uint securityInformation,
            IntPtr securityDescriptor);

        [DllImport("advapi32.dll", EntryPoint = "CreateDirectoryW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CreateDirectoryW(string path, ref SecurityAttributes securityAttributes);

        [DllImport("kernel32.dll", EntryPoint = "CreateFileW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern SafeFileHandle CreateFileW(
            string fileName,
            uint desiredAccess,
            uint shareMode,
            ref SecurityAttributes securityAttributes,
            uint creationDisposition,
            uint flagsAndAttributes,
            IntPtr templateFile);

        [DllImport("advapi32.dll", EntryPoint = "OpenSCManagerW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern IntPtr OpenSCManagerW(string? machineName, string? databaseName, uint desiredAccess);

        [DllImport("advapi32.dll", EntryPoint = "OpenServiceW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern IntPtr OpenServiceW(IntPtr manager, string serviceName, uint desiredAccess);

        [DllImport("advapi32.dll", EntryPoint = "QueryServiceStatus", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool QueryServiceStatus(IntPtr service, out ServiceStatus status);

        [DllImport("advapi32.dll", EntryPoint = "CloseServiceHandle", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CloseServiceHandle(IntPtr handle);

        [DllImport("kernel32.dll", EntryPoint = "LocalFree", SetLastError = true)]
        internal static extern IntPtr LocalFree(IntPtr memory);
    }
}

