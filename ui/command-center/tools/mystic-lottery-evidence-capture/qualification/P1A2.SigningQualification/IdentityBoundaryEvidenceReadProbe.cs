using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Principal;
using Microsoft.Win32;

namespace MysticOS.P1A2.SigningQualification;

internal static class IdentityBoundaryEvidenceReadProbe
{
    private const uint ServiceWin32OwnProcess = 0x00000010;
    private const uint ServiceStartPending = 0x00000002;
    private const uint ServiceRunning = 0x00000004;
    private const uint ServiceStopped = 0x00000001;
    private const uint ErrorServiceSpecificError = 1066;
    private const int ErrorAccessDenied = 5;

    private static readonly ServiceMainCallback ServiceMainRoot = ServiceMain;
    private static readonly HandlerExCallback HandlerRoot = Handler;
    private static string serviceName = string.Empty;
    private static string expectedIdentity = string.Empty;
    private static string role = string.Empty;
    private static string targetPath = string.Empty;
    private static IntPtr statusHandle;

    internal static int RunService(string requestedRole, string sealedResultPath)
    {
        if (!OperatingSystem.IsWindows())
            return 3;

        if (StringComparer.Ordinal.Equals(requestedRole, "broker"))
        {
            role = requestedRole;
            serviceName = "MysticOSP1A2SigningBroker";
            expectedIdentity = @"NT SERVICE\MysticOSP1A2SigningBroker";
        }
        else if (StringComparer.Ordinal.Equals(requestedRole, "supervisor"))
        {
            role = requestedRole;
            serviceName = "MysticOSSupervisor";
            expectedIdentity = @"NT SERVICE\MysticOSSupervisor";
        }
        else
        {
            return 2;
        }

        targetPath = Path.GetFullPath(sealedResultPath);
        var expectedTargetRole = StringComparer.Ordinal.Equals(role, "broker")
            ? "supervisor"
            : "broker";
        if (!IdentityBoundaryResultSecurity.IsExpectedResultPath(expectedTargetRole, targetPath))
            return 2;

        var table = new[]
        {
            new ServiceTableEntry { Name = serviceName, Procedure = ServiceMainRoot },
            new ServiceTableEntry { Name = null, Procedure = null }
        };

        if (Native.StartServiceCtrlDispatcherW(table))
            return 0;

        return Marshal.GetLastWin32Error() == 1063 ? 2 : 1;
    }

    internal static int RunWorker(string brokerResultPath, string supervisorResultPath)
    {
        try
        {
            if (!OperatingSystem.IsWindows())
                return 3;

            var brokerPath = Path.GetFullPath(brokerResultPath);
            var supervisorPath = Path.GetFullPath(supervisorResultPath);
            if (!IdentityBoundaryResultSecurity.IsExpectedResultPath("broker", brokerPath) ||
                !IdentityBoundaryResultSecurity.IsExpectedResultPath("supervisor", supervisorPath))
                throw new UnauthorizedAccessException("WORKER_EVIDENCE_PATH_INVALID");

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
            RequireReadDenied(brokerPath, "BROKER");
            RequireReadDenied(supervisorPath, "SUPERVISOR");

            Console.WriteLine("P1A2_WORKER_BROKER_EVIDENCE_READ_DENIAL=PASS");
            Console.WriteLine("P1A2_WORKER_SUPERVISOR_EVIDENCE_READ_DENIAL=PASS");
            Console.WriteLine("P1A2_WORKER_SEALED_EVIDENCE_NEGATIVE_READ=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                "P1A2_WORKER_SEALED_EVIDENCE_NEGATIVE_READ=FAIL;ERROR_TYPE=" +
                error.GetType().Name + ";HRESULT=0x" + error.HResult.ToString("X8"));
            return 1;
        }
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

            using var identity = WindowsIdentity.GetCurrent();
            if (!StringComparer.OrdinalIgnoreCase.Equals(identity.Name, expectedIdentity))
                throw new UnauthorizedAccessException("SERVICE_EVIDENCE_PROBE_IDENTITY_MISMATCH");

            var principal = new WindowsPrincipal(identity);
            var administratorsSid = new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null);
            if (principal.IsInRole(administratorsSid))
                throw new UnauthorizedAccessException("SERVICE_EVIDENCE_PROBE_TOKEN_IS_ADMINISTRATOR");

            RequireReadDenied(targetPath, role == "broker" ? "SUPERVISOR" : "BROKER");
        }
        catch (Exception error)
        {
            exitCode = 1;
            Console.Error.WriteLine(
                "P1A2_" + role.ToUpperInvariant() + "_SEALED_EVIDENCE_NEGATIVE_READ=FAIL;ERROR_TYPE=" +
                error.GetType().Name + ";HRESULT=0x" + error.HResult.ToString("X8"));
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
                // SCM owns service failure reporting when the service status cannot be updated.
            }
        }
    }

    private static void RequireReadDenied(string path, string targetLabel)
    {
        var accessDenied = false;
        try
        {
            using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read);
            _ = stream.ReadByte();
        }
        catch (UnauthorizedAccessException error) when ((error.HResult & 0xFFFF) == ErrorAccessDenied)
        {
            accessDenied = true;
        }
        catch (IOException error) when ((error.HResult & 0xFFFF) == ErrorAccessDenied)
        {
            accessDenied = true;
        }

        if (!accessDenied)
            throw new UnauthorizedAccessException(
                "SEALED_EVIDENCE_READ_UNEXPECTEDLY_ALLOWED_" + targetLabel);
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
        [DllImport("advapi32.dll", EntryPoint = "StartServiceCtrlDispatcherW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool StartServiceCtrlDispatcherW(
            [In] ServiceTableEntry[] serviceStartTable);

        [DllImport("advapi32.dll", EntryPoint = "RegisterServiceCtrlHandlerExW",
            CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern IntPtr RegisterServiceCtrlHandlerExW(
            string serviceName, HandlerExCallback handler, IntPtr context);

        [DllImport("advapi32.dll", EntryPoint = "SetServiceStatus", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool SetServiceStatus(
            IntPtr serviceStatusHandle, ref ServiceStatus serviceStatus);
    }
}
