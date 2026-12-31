using System.ComponentModel;
using System.Runtime.InteropServices;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsWorkerUser32InitRuntimeDiagnostic
{
    private const int UserObjectName = 2;
    private static readonly TimeSpan ProcessTimeout = TimeSpan.FromSeconds(20);
    private static readonly TimeSpan CleanupTimeout = TimeSpan.FromSeconds(10);

    internal static int Run(string journalDirectory)
    {
        WindowsProcessIncarnationRegistry? registry = null;
        WindowsJobSession? session = null;
        AdmittedProcess? process = null;
        var fenced = false;
        var retained = false;

        try
        {
            EnsureWindows();
            ArgumentException.ThrowIfNullOrWhiteSpace(journalDirectory);
            if (!Directory.Exists(journalDirectory))
                throw new DirectoryNotFoundException("USER32_DIAGNOSTIC_JOURNAL_DIRECTORY_MISSING");

            var manifest = WindowsDeploymentTrustLoader.LoadAndVerify();
            Console.WriteLine("USER32_DIAGNOSTIC_DEPLOYMENT_TRUST=PASS");

            var preflight = WindowsWorkerLaunchPreflight.InspectCurrentProcessToken();
            if (!preflight.IsAllowed)
                throw new UnauthorizedAccessException(preflight.ErrorCode);
            Console.WriteLine("USER32_DIAGNOSTIC_SUPERVISOR_TOKEN_PREFLIGHT=PASS");

            using var workerToken =
                WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken(emitDiagnostics: true);
            if (workerToken.IsInvalid || workerToken.IsClosed)
                throw new UnauthorizedAccessException("USER32_DIAGNOSTIC_WORKER_TOKEN_INVALID");
            Console.WriteLine("USER32_DIAGNOSTIC_RESTRICTED_TOKEN=PASS");

            var windowStation = Native.GetProcessWindowStation();
            if (windowStation == IntPtr.Zero)
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_DIAGNOSTIC_WINDOW_STATION_UNAVAILABLE");

            var desktop = Native.GetThreadDesktop(Native.GetCurrentThreadId());
            if (desktop == IntPtr.Zero)
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_DIAGNOSTIC_DESKTOP_UNAVAILABLE");

            var stationName = ReadUserObjectName(windowStation);
            var desktopName = ReadUserObjectName(desktop);
            if (string.IsNullOrWhiteSpace(stationName) || string.IsNullOrWhiteSpace(desktopName))
                throw new InvalidOperationException("USER32_DIAGNOSTIC_DESKTOP_IDENTITY_UNAVAILABLE");

            var desktopPath = stationName + "\\" + desktopName;
            Console.WriteLine($"USER32_DIAGNOSTIC_WINDOW_STATION={stationName}");
            Console.WriteLine($"USER32_DIAGNOSTIC_DESKTOP={desktopName}");
            Console.WriteLine("USER32_DIAGNOSTIC_LAUNCH_DESKTOP_EXPLICIT=PASS");

            registry = new WindowsProcessIncarnationRegistry(
                Path.Combine(journalDirectory, "incarnations.jsonl"));
            session = new WindowsJobSession(registry);
            if (!session.VerifyContainmentPolicy())
                throw new InvalidOperationException("USER32_DIAGNOSTIC_JOB_CONTAINMENT_POLICY_INVALID");
            if (session.GetActiveProcessCount() != 0)
                throw new InvalidOperationException("USER32_DIAGNOSTIC_JOB_NOT_EMPTY_BEFORE_LAUNCH");
            Console.WriteLine("USER32_DIAGNOSTIC_JOB_EMPTY_BEFORE_LAUNCH=PASS");

            using var environmentBlock = WindowsWorkerEnvironmentBlock.Create();
            process = session.LaunchDiagnosticSuspendedThenResume(
                manifest.NodeExecutablePath,
                "--version",
                manifest.WorkingDirectory,
                workerToken,
                environmentBlock,
                desktopPath);
            Console.WriteLine($"USER32_DIAGNOSTIC_PROCESS_ADMITTED=PASS:{process.ProcessId}");

            if (!session.WaitForProcessExit(process, ProcessTimeout))
            {
                Console.Error.WriteLine("USER32_DIAGNOSTIC_PROCESS_TIMEOUT=FAIL");
                session.TerminateDiagnosticProcessAndObserve(process, CleanupTimeout);
                fenced = true;
                Console.WriteLine("USER32_DIAGNOSTIC_PROCESS_CLEANUP=PASS");
                return 2;
            }

            var exitCode = session.WaitForProcessExitAndGetExitCode(process);
            Console.WriteLine($"USER32_DIAGNOSTIC_PROCESS_EXIT_CODE=0x{exitCode:X8}");

            session.TerminateDiagnosticProcessAndObserve(process, CleanupTimeout);
            fenced = true;
            Console.WriteLine("USER32_DIAGNOSTIC_JOB_FENCE=PASS:ACTIVE_PROCESSES=0;TOTAL_PROCESSES=1");

            if (exitCode != 0)
            {
                Console.Error.WriteLine("USER32_INITIALIZATION_RUNTIME=FAIL");
                return 2;
            }

            Console.WriteLine("USER32_DESKTOP_NODE_STARTUP=PASS;NODE_VERSION_ONLY;USER32_DLL_LOAD_NOT_INDEPENDENTLY_ASSERTED");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"USER32_INITIALIZATION_RUNTIME=INDETERMINATE:{error.GetType().Name}:{error.Message}");
            return 2;
        }
        finally
        {
            if (session is not null &&
                (session.HasUnresolvedCleanup || (process is not null && !fenced)))
            {
                retained = true;
                try
                {
                    if (!session.HasUnresolvedCleanup)
                        session.RetainForUnresolvedCleanup();
                    Console.Error.WriteLine(
                        "USER32_DIAGNOSTIC_CLEANUP=UNRESOLVED;JOB_AND_PROCESS_HANDLES_RETAINED;NO_JOB_TERMINATION");
                }
                catch (Exception retainError)
                {
                    Console.Error.WriteLine(
                        $"USER32_DIAGNOSTIC_HANDLE_RETENTION=FAILED:{retainError.GetType().Name}");
                }
            }

            if (!retained)
            {
                session?.Dispose();
                registry?.Dispose();
            }
        }
    }

    private static string ReadUserObjectName(IntPtr userObject)
    {
        _ = Native.GetUserObjectInformationW(
            userObject, UserObjectName, IntPtr.Zero, 0, out var requiredLength);
        if (requiredLength == 0)
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "USER32_DIAGNOSTIC_USER_OBJECT_NAME_SIZE_QUERY_FAILED");

        var buffer = Marshal.AllocHGlobal(checked((int)requiredLength));
        try
        {
            if (!Native.GetUserObjectInformationW(
                    userObject, UserObjectName, buffer, requiredLength, out _))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_DIAGNOSTIC_USER_OBJECT_NAME_QUERY_FAILED");
            return Marshal.PtrToStringUni(buffer)
                ?? throw new InvalidOperationException("USER32_DIAGNOSTIC_USER_OBJECT_NAME_EMPTY");
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void EnsureWindows()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The USER32 runtime diagnostic requires Windows.");
    }

    private static class Native
    {
        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetProcessWindowStation();

        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetThreadDesktop(uint threadId);

        [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetUserObjectInformationW(
            IntPtr userObject, int index, IntPtr information, uint length, out uint needed);

        [DllImport("kernel32.dll")]
        internal static extern uint GetCurrentThreadId();
    }
}
