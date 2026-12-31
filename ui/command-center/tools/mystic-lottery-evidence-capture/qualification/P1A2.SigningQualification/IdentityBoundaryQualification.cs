using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Security.Principal;
using Microsoft.Win32;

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
        var approvedRoot = Path.TrimEndingDirectorySeparator(Path.GetFullPath(IdentityBoundaryProbe.QualificationRoot)) +
            Path.DirectorySeparatorChar;
        if (!resultPath.StartsWith(approvedRoot, StringComparison.OrdinalIgnoreCase) ||
            !StringComparer.OrdinalIgnoreCase.Equals(Path.GetFileName(Path.GetDirectoryName(resultPath)), "Results"))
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

        using var stream = new FileStream(resultPath, FileMode.CreateNew, FileAccess.Write, FileShare.Read);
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
