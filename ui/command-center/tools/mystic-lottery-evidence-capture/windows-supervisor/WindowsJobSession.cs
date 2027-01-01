using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using Microsoft.Win32.SafeHandles;

#pragma warning disable CS0649 // Win32 fills these interop structure fields.

namespace MysticOS.WindowsSupervisor;

public sealed class WindowsJobSession : IDisposable
{
    private const uint CreateSuspended = 0x00000004;
    private const uint CreateUnicodeEnvironment = 0x00000400;
    private const int StartfUseStdHandles = 0x00000100;
    private const uint JobObjectBasicAccountingInformation = 1;
    private const uint JobObjectExtendedLimitInformation = 9;
    private const uint KillOnJobClose = 0x00002000;
    private const uint BreakawayOk = 0x00000800;
    private const uint SilentBreakawayOk = 0x00001000;
    private const uint CreateBreakawayFromJob = 0x01000000;
    private const uint WaitObject0 = 0;
    private const uint WaitTimeout = 0x00000102;
    private const uint WaitFailed = 0xFFFFFFFF;
    private const uint JobObjectQuery = 0x0004;
    private const uint JobObjectTerminate = 0x0008;
    private const uint Synchronize = 0x00100000;
    private const uint ProcessQueryLimitedInformation = 0x00001000;
    private const uint ErrorFileNotFound = 2;
    private const uint ErrorInvalidParameter = 87;
    private const uint ErrorAlreadyExists = 183;
    private const uint RequiredJobLimitFlags = KillOnJobClose;
    private readonly object gate = new();
    private readonly SafeJobHandle job;
    private readonly WindowsProcessIncarnationRegistry registry;
    private readonly Guid sessionId = Guid.NewGuid();
    private readonly string jobObjectName;
    private readonly List<AdmittedProcess> processes = [];
    private static readonly System.Collections.Concurrent.ConcurrentBag<WindowsJobSession> RetainedUnresolvedSessions = new();
    private SafeKernelHandle? unresolvedLaunchProcessHandle;
    private SafeKernelHandle? unresolvedLaunchThreadHandle;
    private bool retainedForUnresolvedCleanup;
    private bool launchClosed;
    private bool disposed;
    private long launchGeneration;

    public WindowsJobSession(WindowsProcessIncarnationRegistry registry)
    {
        EnsureWindows();
        this.registry = registry ?? throw new ArgumentNullException(nameof(registry));
        jobObjectName = BuildJobObjectName(registry.HostId, sessionId);
        registry.RecordJobSessionReserved(sessionId, jobObjectName);

        job = Native.CreateJobObjectW(IntPtr.Zero, jobObjectName);
        if (job.IsInvalid)
        {
            var error = Marshal.GetLastWin32Error();
            registry.RecordJobSessionReservationAborted(sessionId, jobObjectName, "create-failed");
            throw new Win32Exception(error);
        }

        var createError = Marshal.GetLastWin32Error();
        if (createError == ErrorAlreadyExists)
        {
            job.Dispose();
            registry.RecordJobSessionReservationAborted(sessionId, jobObjectName, "name-collision");
            throw new InvalidOperationException("The generated Job Object name already exists.");
        }

        var limits = new JobObjectExtendedLimitInformation
        {
            BasicLimitInformation = new JobObjectBasicLimitInformation
            {
                LimitFlags = RequiredJobLimitFlags
            }
        };
        if (!Native.SetInformationJobObject(job, JobObjectExtendedLimitInformation, ref limits,
                (uint)Marshal.SizeOf<JobObjectExtendedLimitInformation>()))
        {
            var error = Marshal.GetLastWin32Error();
            job.Dispose();
            throw new Win32Exception(error);
        }

        try { this.registry.RecordJobSessionStarted(sessionId, jobObjectName, RequiredJobLimitFlags); }
        catch { job.Dispose(); throw; }
    }


    public Guid SessionId => sessionId;
    public string JobObjectName => jobObjectName;
    public long LaunchGeneration { get { lock (gate) return launchGeneration; } }
    internal bool HasUnresolvedCleanup { get { lock (gate) return retainedForUnresolvedCleanup; } }

    public static IReadOnlyList<JobSessionRecoveryObservation> RecoverUnfencedSessions(
        WindowsProcessIncarnationRegistry registry, TimeSpan timeout)
    {
        EnsureWindows();
        ArgumentNullException.ThrowIfNull(registry);
        if (timeout <= TimeSpan.Zero || timeout.TotalMilliseconds > uint.MaxValue - 1)
            throw new ArgumentOutOfRangeException(nameof(timeout));

        var recovered = new List<JobSessionRecoveryObservation>();
        foreach (var session in registry.ReadUnfencedJobSessions())
        {
            if (session.RecoveryBlocked)
                throw new InvalidOperationException(
                    $"Job session {session.JobSessionId} requires manual recovery review: {session.RecoveryBlockReason}");

            if (session.WasStarted && session.LimitFlags != RequiredJobLimitFlags)
            {
                const string reason = "The journaled Job Object limit flags are not the required kill-on-close/no-breakaway policy.";
                registry.RecordJobSessionRecoveryBlocked(
                    session.JobSessionId, session.JobObjectName, reason);
                throw new InvalidDataException(reason);
            }

            var expectedName = BuildJobObjectName(registry.HostId, session.JobSessionId);
            if (!StringComparer.Ordinal.Equals(session.JobObjectName, expectedName))
            {
                const string reason = "The journal Job Object name does not match its host/session identity.";
                registry.RecordJobSessionRecoveryBlocked(
                    session.JobSessionId, session.JobObjectName, reason);
                throw new InvalidDataException(reason);
            }

            // KILL_ON_JOB_CLOSE can destroy the named object after its members exit.
            // If the name is gone, recovery must still verify every journaled process incarnation.
            using var oldJob = Native.OpenJobObjectW(
                JobObjectQuery | JobObjectTerminate | Synchronize, false, session.JobObjectName);
            string disposition;
            if (oldJob.IsInvalid)
            {
                var error = Marshal.GetLastWin32Error();
                if (error != ErrorFileNotFound)
                    throw new Win32Exception(error, "Could not open the previous supervisor Job Object.");

                disposition = "object-absent-after-owner-exit";
            }
            else
            {
                if (session.WasStarted)
                {
                    if (!Native.QueryInformationJobObject(oldJob, JobObjectExtendedLimitInformation,
                            out var information, (uint)Marshal.SizeOf<JobObjectExtendedLimitInformation>()))
                        throw new Win32Exception(Marshal.GetLastWin32Error());

                    var observedFlags = information.BasicLimitInformation.LimitFlags;
                    if (observedFlags != session.LimitFlags ||
                        (observedFlags & RequiredJobLimitFlags) != RequiredJobLimitFlags ||
                        (observedFlags & (BreakawayOk | SilentBreakawayOk)) != 0)
                    {
                        const string reason = "The abandoned Job Object containment policy differs from its journaled policy.";
                        registry.RecordJobSessionRecoveryBlocked(
                            session.JobSessionId, session.JobObjectName, reason);
                        throw new InvalidDataException(reason);
                    }
                }

                var wait = Native.WaitForSingleObject(oldJob, 0);
                if (wait != WaitObject0)
                {
                    if (!Native.TerminateJobObject(oldJob, 0xE004))
                        throw new Win32Exception(Marshal.GetLastWin32Error(),
                            "Could not terminate the abandoned Job Object.");
                    wait = Native.WaitForSingleObject(oldJob, (uint)timeout.TotalMilliseconds);
                }

                if (wait == WaitTimeout)
                    throw new TimeoutException("The abandoned Job Object did not become signaled before timeout.");
                if (wait != WaitObject0)
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "The abandoned Job Object completion wait failed.");

                disposition = session.WasStarted
                    ? "terminated-and-signaled"
                    : "reserved-session-terminated-and-signaled";
            }

            var processWait = Stopwatch.StartNew();
            var verifiedProcesses = registry.ReadJobSessionAdmittedProcesses(session.JobSessionId);
            foreach (var admitted in verifiedProcesses)
            {
                var remaining = timeout - processWait.Elapsed;
                if (remaining <= TimeSpan.Zero ||
                    !WaitForProcessIncarnationExit(admitted.ProcessId, admitted.CreationFileTime, remaining))
                    throw new TimeoutException(
                        $"Admitted process incarnation {admitted.ProcessId}/{admitted.CreationFileTime} remains alive after Job Object recovery.");
            }

            if (StringComparer.Ordinal.Equals(disposition, "object-absent-after-owner-exit"))
                disposition = "object-absent-after-owner-exit-processes-verified";

            var observedAt = DateTimeOffset.UtcNow;
            registry.RecordJobSessionCrashRecovered(
                session.JobSessionId, session.JobObjectName, disposition, verifiedProcesses, observedAt);
            recovered.Add(new JobSessionRecoveryObservation(
                session.JobSessionId, session.JobObjectName, disposition, observedAt));
        }

        return recovered;
    }

    public static bool WaitForProcessIncarnationExit(
        uint processId, long creationFileTime, TimeSpan timeout)
    {
        EnsureWindows();
        if (timeout < TimeSpan.Zero || timeout.TotalMilliseconds > uint.MaxValue - 1)
            throw new ArgumentOutOfRangeException(nameof(timeout));

        using var process = Native.OpenProcess(
            Synchronize | ProcessQueryLimitedInformation, false, processId);
        if (process.IsInvalid)
        {
            var error = Marshal.GetLastWin32Error();
            if (error == ErrorInvalidParameter) return true;
            throw new Win32Exception(error, "Could not reopen the admitted process incarnation.");
        }

        if (!Native.GetProcessTimes(process, out var creation, out _, out _, out _))
            throw new Win32Exception(Marshal.GetLastWin32Error());

        if (creation.Value != creationFileTime) return true;

        var wait = Native.WaitForSingleObject(process, (uint)timeout.TotalMilliseconds);
        if (wait == WaitObject0) return true;
        if (wait == WaitTimeout) return false;
        if (wait == WaitFailed) throw new Win32Exception(Marshal.GetLastWin32Error());
        throw new InvalidOperationException("Unexpected process-incarnation wait result.");
    }

    private static string BuildJobObjectName(string hostId, Guid sessionId) =>
        $@"Local\MysticOSSupervisor.Job.{hostId}.{sessionId:N}";

    public bool VerifyContainmentPolicy()
    {
        lock (gate)
        {
            ThrowIfDisposed();
            if (!Native.QueryInformationJobObject(job, JobObjectExtendedLimitInformation,
                    out var information, (uint)Marshal.SizeOf<JobObjectExtendedLimitInformation>()))
                throw new Win32Exception(Marshal.GetLastWin32Error());
            var flags = information.BasicLimitInformation.LimitFlags;
            return (flags & KillOnJobClose) != 0 &&
                (flags & (BreakawayOk | SilentBreakawayOk)) == 0;
        }
    }

    public bool WaitForProcessExit(AdmittedProcess process, TimeSpan timeout)
    {
        ArgumentNullException.ThrowIfNull(process);
        if (timeout < TimeSpan.Zero || timeout.TotalMilliseconds > uint.MaxValue - 1)
            throw new ArgumentOutOfRangeException(nameof(timeout));
        lock (gate)
        {
            ThrowIfDisposed();
            if (!processes.Contains(process))
                throw new InvalidOperationException("The process is not owned by this Job session.");
            var result = Native.WaitForSingleObject(process.Handle, (uint)timeout.TotalMilliseconds);
            if (result == WaitObject0) return true;
            if (result == WaitTimeout) return false;
            if (result == WaitFailed) throw new Win32Exception(Marshal.GetLastWin32Error());
            throw new InvalidOperationException("Unexpected process wait result.");
        }
    }

    public uint WaitForProcessExitAndGetExitCode(AdmittedProcess process)
    {
        ArgumentNullException.ThrowIfNull(process);
        lock (gate)
        {
            ThrowIfDisposed();
            if (!processes.Contains(process))
                throw new InvalidOperationException("The process is not owned by this Job session.");
        }

        var wait = Native.WaitForSingleObject(process.Handle, uint.MaxValue);
        if (wait == WaitFailed)
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "The admitted process exit wait failed.");
        if (wait != WaitObject0)
            throw new InvalidOperationException("The admitted process exit wait returned an unexpected result.");
        if (!Native.GetExitCodeProcess(process.Handle, out var exitCode))
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "The admitted process exit code could not be read.");
        return exitCode;
    }

    public static bool IsCurrentProcessInJob()
    {
        EnsureWindows();
        if (!Native.IsProcessInJob(Native.GetCurrentProcess(), IntPtr.Zero, out var inJob))
            throw new Win32Exception(Marshal.GetLastWin32Error());
        return inJob;
    }

    public static bool VerifyBreakawayIsDenied()
    {
        EnsureWindows();
        if (!IsCurrentProcessInJob()) return false;
        var applicationPath = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.System), "cmd.exe");
        var startup = new StartupInfo { Size = Marshal.SizeOf<StartupInfo>() };
        var commandLine = new StringBuilder(Quote(applicationPath) + " /c exit 0");
        if (Native.CreateProcessW(applicationPath, commandLine, IntPtr.Zero, IntPtr.Zero,
                false, CreateBreakawayFromJob, IntPtr.Zero,
                Environment.GetFolderPath(Environment.SpecialFolder.System),
                ref startup, out var information))
        {
            using var process = new SafeKernelHandle(information.Process);
            using var thread = new SafeKernelHandle(information.Thread);
            if (!Native.TerminateProcess(process, 0xE003))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "Unexpected breakaway process could not be terminated.");
            if (Native.WaitForSingleObject(process, 10_000) != WaitObject0)
                throw new InvalidOperationException("Unexpected breakaway process termination was not observed.");
            return false;
        }
        return Marshal.GetLastWin32Error() == 5;
    }

    public AdmittedProcess LaunchSuspendedThenResume(
        string applicationPath, string arguments, string? workingDirectory = null) =>
        LaunchSuspendedThenResumeCore(applicationPath, arguments, workingDirectory, null);

    internal AdmittedProcess LaunchDiagnosticSuspendedThenResume(
        string applicationPath, string arguments, string? workingDirectory,
        SafeKernelHandle primaryToken, WindowsWorkerEnvironmentBlock environmentBlock,
        string desktop)
    {
        ArgumentNullException.ThrowIfNull(primaryToken);
        ArgumentNullException.ThrowIfNull(environmentBlock);
        ArgumentException.ThrowIfNullOrWhiteSpace(desktop);
        if (primaryToken.IsInvalid || primaryToken.IsClosed)
            throw new ArgumentException("A valid Worker primary token is required.", nameof(primaryToken));
        return LaunchSuspendedThenResumeCore(
            applicationPath, arguments, workingDirectory, primaryToken, environmentBlock.Handle,
            desktop, requireSingleActiveProcess: true);
    }

    internal AdmittedProcess LaunchDiagnosticSuspendedThenResume(
        string applicationPath, string arguments, string? workingDirectory,
        SafeKernelHandle primaryToken, WindowsWorkerEnvironmentBlock environmentBlock,
        string desktop, WindowsDiagnosticOutputCapture outputCapture)
    {
        ArgumentNullException.ThrowIfNull(primaryToken);
        ArgumentNullException.ThrowIfNull(environmentBlock);
        ArgumentNullException.ThrowIfNull(outputCapture);
        ArgumentException.ThrowIfNullOrWhiteSpace(desktop);
        if (primaryToken.IsInvalid || primaryToken.IsClosed)
            throw new ArgumentException("A valid Worker primary token is required.", nameof(primaryToken));
        return LaunchSuspendedThenResumeCore(
            applicationPath, arguments, workingDirectory, primaryToken, environmentBlock.Handle,
            desktop, requireSingleActiveProcess: true, diagnosticOutputCapture: outputCapture);
    }

    internal AdmittedProcess LaunchDiagnosticSuspendedWithoutResume(
        string applicationPath, string arguments, string? workingDirectory,
        SafeKernelHandle primaryToken, WindowsWorkerEnvironmentBlock environmentBlock,
        string desktop)
    {
        ArgumentNullException.ThrowIfNull(primaryToken);
        ArgumentNullException.ThrowIfNull(environmentBlock);
        ArgumentException.ThrowIfNullOrWhiteSpace(desktop);
        if (primaryToken.IsInvalid || primaryToken.IsClosed)
            throw new ArgumentException("A valid Worker primary token is required.", nameof(primaryToken));
        return LaunchSuspendedThenResumeCore(
            applicationPath, arguments, workingDirectory, primaryToken, environmentBlock.Handle,
            desktop, requireSingleActiveProcess: true, resumeProcess: false);
    }

    internal AdmittedProcess LaunchSuspendedThenResume(
        string applicationPath, string arguments, string? workingDirectory,
        SafeKernelHandle primaryToken, WindowsWorkerEnvironmentBlock environmentBlock)
    {
        ArgumentNullException.ThrowIfNull(environmentBlock);
        return LaunchSuspendedThenResume(
            applicationPath, arguments, workingDirectory, primaryToken, environmentBlock.Handle);
    }

    public AdmittedProcess LaunchSuspendedThenResume(
        string applicationPath, string arguments, string? workingDirectory,
        SafeKernelHandle primaryToken, IntPtr environmentBlock)
    {
        ArgumentNullException.ThrowIfNull(primaryToken);
        if (primaryToken.IsInvalid || primaryToken.IsClosed)
            throw new ArgumentException("A valid worker primary token is required.", nameof(primaryToken));
        if (environmentBlock == IntPtr.Zero)
            throw new ArgumentException("An explicit Unicode worker environment block is required.", nameof(environmentBlock));
        return LaunchSuspendedThenResumeCore(
            applicationPath, arguments, workingDirectory, primaryToken, environmentBlock);
    }

    private AdmittedProcess LaunchSuspendedThenResumeCore(
        string applicationPath, string arguments, string? workingDirectory,
        SafeKernelHandle? primaryToken, IntPtr environmentBlock = default,
        string? desktop = null, bool requireSingleActiveProcess = false,
        bool resumeProcess = true,
        WindowsDiagnosticOutputCapture? diagnosticOutputCapture = null)
    {
        EnsureWindows();
        ArgumentException.ThrowIfNullOrWhiteSpace(applicationPath);
        lock (gate)
        {
            ThrowIfUnavailable();
            if (launchClosed) throw new InvalidOperationException("Writer launch gate is closed.");
            var generation = registry.ReserveLaunchGeneration(sessionId);
            launchGeneration = generation;

            var commandLine = new StringBuilder(Quote(applicationPath) +
                (string.IsNullOrWhiteSpace(arguments) ? string.Empty : " " + arguments));
            // Production Worker launches leave standard handles unset. Only the explicit
            // USER32 Stage 2 diagnostic may attach its isolated anonymous output pipes.
            var startup = new StartupInfo
            {
                Size = Marshal.SizeOf<StartupInfo>(),
                Desktop = desktop,
                Flags = diagnosticOutputCapture is null ? 0 : StartfUseStdHandles,
                StdInput = diagnosticOutputCapture?.StandardInputHandle ?? IntPtr.Zero,
                StdOutput = diagnosticOutputCapture?.StandardOutputHandle ?? IntPtr.Zero,
                StdError = diagnosticOutputCapture?.StandardOutputHandle ?? IntPtr.Zero
            };
            var created = primaryToken is null
                ? Native.CreateProcessW(applicationPath, commandLine, IntPtr.Zero, IntPtr.Zero,
                    false, CreateSuspended, IntPtr.Zero, workingDirectory, ref startup, out var info)
                : Native.CreateProcessWithTokenW(primaryToken, 0, applicationPath, commandLine,
                    CreateSuspended | CreateUnicodeEnvironment, environmentBlock,
                    workingDirectory, ref startup, out info);
            if (!created)
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    primaryToken is null ? "CreateProcessW failed." : "CreateProcessWithTokenW failed.");

            var process = new SafeKernelHandle(info.Process);
            var thread = new SafeKernelHandle(info.Thread);
            AdmittedProcess? record = null;
            var admissionRecorded = false;
            var admitted = false;
            try
            {
                // Close the Supervisor's local copies before resuming the diagnostic child.
                // Its stdin then observes EOF; output reaches EOF once the child exits.
                diagnosticOutputCapture?.CloseParentChildHandles();
                if (!Native.AssignProcessToJobObject(job, process))
                    throw new Win32Exception(Marshal.GetLastWin32Error(), "Job assignment failed; worker remains suspended.");
                if (primaryToken is not null)
                {
                    // CreateProcessWithTokenW creates this process in the supplied token's
                    // security context. Revalidate that retained token handle directly;
                    // reopening the process token performs a separate token-object DACL check.
                    WindowsWorkerTokenProvider.VerifyPrimaryToken(primaryToken);
                }
                if (!Native.GetProcessTimes(process, out var creation, out _, out _, out _))
                    throw new Win32Exception(Marshal.GetLastWin32Error(), "Could not bind process incarnation.");
                record = new AdmittedProcess(info.ProcessId, info.ThreadId, creation.Value, generation, process);
                processes.Add(record);
                registry.RecordProcessAdmitted(sessionId, record);
                admissionRecorded = true;
                if (requireSingleActiveProcess)
                {
                    var accounting = QueryJobAccounting();
                    if (accounting.ActiveProcesses != 1 || accounting.TotalProcesses != 1)
                        throw new InvalidOperationException(
                            $"USER32_DIAGNOSTIC_JOB_MEMBERSHIP_UNPROVEN:active={accounting.ActiveProcesses};total={accounting.TotalProcesses}");
                    Console.WriteLine("USER32_DIAGNOSTIC_JOB_ACTIVE_PROCESSES_BEFORE_RESUME=1;TOTAL_PROCESSES=1");
                }
                if (resumeProcess)
                {
                    if (Native.ResumeThread(thread) == uint.MaxValue)
                        throw new Win32Exception(Marshal.GetLastWin32Error(), "Worker resume failed.");
                }
                else
                {
                    Console.WriteLine("USER32_DIAGNOSTIC_PROCESS_REMAINS_SUSPENDED=PASS");
                }
                admitted = true;
                return record;
            }
            finally
            {
                try
                {
                    if (!admitted)
                    {
                        CompleteUnadmittedLaunchCleanup(
                            process,
                            thread,
                            record,
                            admissionRecorded,
                            () => Native.TerminateProcess(process, 0xE001),
                            () => Native.WaitForSingleObject(process, 10_000));
                    }
                }
                finally
                {
                    if (!HasUnresolvedCleanup)
                    {
                        if (!admitted) process.Dispose();
                        thread.Dispose();
                    }
                }
            }
        }
    }

    private void CompleteUnadmittedLaunchCleanup(
        SafeKernelHandle processHandle,
        SafeKernelHandle threadHandle,
        AdmittedProcess? record,
        bool admissionRecorded,
        Func<bool> terminateProcess,
        Func<uint> waitForProcessExit)
    {
        ArgumentNullException.ThrowIfNull(processHandle);
        ArgumentNullException.ThrowIfNull(threadHandle);
        ArgumentNullException.ThrowIfNull(terminateProcess);
        ArgumentNullException.ThrowIfNull(waitForProcessExit);

        lock (gate)
        {
            var terminationRequested = false;
            var terminationError = 0;
            Exception? terminationCallError = null;
            try
            {
                terminationRequested = terminateProcess();
                if (!terminationRequested) terminationError = Marshal.GetLastWin32Error();
            }
            catch (Exception error)
            {
                terminationCallError = error;
            }

            uint waitResult;
            int waitError;
            try
            {
                waitResult = waitForProcessExit();
                waitError = waitResult == WaitFailed ? Marshal.GetLastWin32Error() : 0;
            }
            catch (Exception error)
            {
                RetainUnresolvedLaunchHandles(processHandle, threadHandle);
                throw new InvalidOperationException(
                    $"UNADMITTED_LAUNCH_CLEANUP_UNRESOLVED;termination-requested={terminationRequested};" +
                    $"termination-win32={terminationError};wait-call-threw={error.GetType().Name};" +
                    "process-and-thread-handles-retained",
                    error);
            }

            if (waitResult != WaitObject0)
            {
                RetainUnresolvedLaunchHandles(processHandle, threadHandle);
                var waitDetail = waitResult == WaitFailed
                    ? $"wait-failed-win32={waitError}"
                    : $"wait-result=0x{waitResult:X8}";
                var innerError = terminationCallError ??
                    (waitError == 0 ? null : new Win32Exception(waitError));
                throw new InvalidOperationException(
                    $"UNADMITTED_LAUNCH_CLEANUP_UNRESOLVED;termination-requested={terminationRequested};" +
                    $"termination-win32={terminationError};terminate-call-error={terminationCallError?.GetType().Name ?? "none"};" +
                    $"{waitDetail};process-and-thread-handles-retained",
                    innerError);
            }

            if (record is not null)
            {
                processes.Remove(record);
                if (admissionRecorded)
                    registry.RecordProcessLaunchAborted(sessionId, record);
            }
        }
    }

    private void RetainUnresolvedLaunchHandles(
        SafeKernelHandle processHandle,
        SafeKernelHandle threadHandle)
    {
        lock (gate)
        {
            ThrowIfDisposed();
            if (processHandle.IsClosed || processHandle.IsInvalid ||
                threadHandle.IsClosed || threadHandle.IsInvalid)
                throw new InvalidOperationException("UNRESOLVED_LAUNCH_HANDLES_INVALID");
            if (retainedForUnresolvedCleanup)
            {
                if (!ReferenceEquals(unresolvedLaunchProcessHandle, processHandle) ||
                    !ReferenceEquals(unresolvedLaunchThreadHandle, threadHandle))
                    throw new InvalidOperationException("UNRESOLVED_LAUNCH_HANDLES_ALREADY_RETAINED");
                return;
            }

            unresolvedLaunchProcessHandle = processHandle;
            unresolvedLaunchThreadHandle = threadHandle;
            RetainForUnresolvedCleanup();
        }
    }

    internal static int RunUnresolvedLaunchCleanupRetentionSmoke()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("WINDOWS_JOB_UNRESOLVED_LAUNCH_CLEANUP_RETENTION=UNSUPPORTED_PLATFORM");
            return 3;
        }

        var journalPath = Path.Combine(
            Path.GetTempPath(), $"mysticos-unresolved-launch-cleanup-{Guid.NewGuid():N}.jsonl");
        WindowsProcessIncarnationRegistry? registry = null;
        WindowsJobSession? session = null;
        try
        {
            registry = new WindowsProcessIncarnationRegistry(journalPath, FileOptions.DeleteOnClose);
            session = new WindowsJobSession(registry);
            using var processEvent = new EventWaitHandle(false, EventResetMode.ManualReset);
            using var threadEvent = new EventWaitHandle(false, EventResetMode.ManualReset);
            var processHandle = TransferEventHandle(processEvent);
            var threadHandle = TransferEventHandle(threadEvent);

            try
            {
                session.CompleteUnadmittedLaunchCleanup(
                    processHandle, threadHandle, null, false,
                    () => false, () => WaitTimeout);
                throw new InvalidOperationException("UNRESOLVED_LAUNCH_RETENTION_SMOKE_DID_NOT_FAIL_CLOSED");
            }
            catch (InvalidOperationException error) when (
                error.Message.StartsWith("UNADMITTED_LAUNCH_CLEANUP_UNRESOLVED;", StringComparison.Ordinal))
            {
                // The injected timeout must take the same retention path as a native wait timeout.
            }

            session.Dispose();
            registry.Dispose();
            if (!session.HasUnresolvedCleanup || processHandle.IsClosed || threadHandle.IsClosed)
                throw new InvalidOperationException("UNRESOLVED_LAUNCH_HANDLES_WERE_NOT_RETAINED");
            if (session.GetActiveProcessCount() != 0)
                throw new InvalidOperationException("UNRESOLVED_LAUNCH_JOB_HANDLE_WAS_CLOSED");
            if (registry.ReserveLaunchGeneration(Guid.NewGuid()) != 1)
                throw new InvalidOperationException("UNRESOLVED_LAUNCH_REGISTRY_WAS_CLOSED");

            Console.WriteLine("WINDOWS_JOB_UNRESOLVED_LAUNCH_CLEANUP_RETENTION=PASS");
            Console.WriteLine("WINDOWS_JOB_UNRESOLVED_LAUNCH_PROCESS_HANDLE_RETAINED=PASS");
            Console.WriteLine("WINDOWS_JOB_UNRESOLVED_LAUNCH_THREAD_HANDLE_RETAINED=PASS");
            Console.WriteLine("WINDOWS_JOB_UNRESOLVED_LAUNCH_JOB_HANDLE_RETAINED=PASS");
            Console.WriteLine("WINDOWS_JOB_UNRESOLVED_LAUNCH_REGISTRY_RETAINED=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WINDOWS_JOB_UNRESOLVED_LAUNCH_CLEANUP_RETENTION=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
        finally
        {
            if (session is not null && !session.HasUnresolvedCleanup)
                session.Dispose();
            registry?.Dispose();
        }
    }

    private static SafeKernelHandle TransferEventHandle(EventWaitHandle eventHandle)
    {
        var waitHandle = eventHandle.SafeWaitHandle;
        var rawHandle = waitHandle.DangerousGetHandle();
        if (rawHandle == IntPtr.Zero || rawHandle == new IntPtr(-1))
            throw new InvalidOperationException("UNRESOLVED_LAUNCH_RETENTION_SMOKE_EVENT_HANDLE_INVALID");
        waitHandle.SetHandleAsInvalid();
        return new SafeKernelHandle(rawHandle);
    }

    internal uint GetActiveProcessCount() => QueryJobAccounting().ActiveProcesses;

    internal DiagnosticJobMembershipObservation VerifyDiagnosticProcessMembership(
        AdmittedProcess process)
    {
        ArgumentNullException.ThrowIfNull(process);
        lock (gate)
        {
            ThrowIfDisposed();
            if (!processes.Contains(process))
                throw new InvalidOperationException("USER32_STAGE1_PROCESS_NOT_OWNED_BY_JOB_SESSION");
            if (process.ProcessId == 0 || process.ThreadId == 0)
                throw new InvalidDataException("USER32_STAGE1_PROCESS_OR_THREAD_ID_INVALID");
            if (!Native.GetProcessTimes(process.Handle, out var creation, out _, out _, out _))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE1_PROCESS_CREATION_TIME_QUERY_FAILED");
            if (creation.Value != process.CreationFileTime)
                throw new InvalidDataException("USER32_STAGE1_PROCESS_INCARNATION_MISMATCH");
            if (!Native.IsProcessInJob(process.Handle, job, out var isInJob))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE1_EXACT_JOB_MEMBERSHIP_QUERY_FAILED");
            if (!isInJob)
                throw new InvalidDataException("USER32_STAGE1_PROCESS_NOT_IN_EXPECTED_JOB");

            var accounting = QueryJobAccounting();
            if (accounting.TotalProcesses != 1 || accounting.ActiveProcesses != 1)
                throw new InvalidDataException(
                    $"USER32_STAGE1_JOB_ACCOUNTING_INVALID:total={accounting.TotalProcesses};active={accounting.ActiveProcesses}");

            return new DiagnosticJobMembershipObservation(
                process.ProcessId,
                process.ThreadId,
                creation.Value,
                accounting.TotalProcesses,
                accounting.ActiveProcesses);
        }
    }

    internal FenceObservation TerminateDiagnosticProcessAndObserve(
        AdmittedProcess process, TimeSpan timeout)
    {
        ArgumentNullException.ThrowIfNull(process);
        if (timeout <= TimeSpan.Zero || timeout.TotalMilliseconds > uint.MaxValue - 1)
            throw new ArgumentOutOfRangeException(nameof(timeout));

        lock (gate)
        {
            ThrowIfDisposed();
            if (!processes.Contains(process))
                throw new InvalidOperationException("The diagnostic process is not owned by this Job session.");
            launchClosed = true;

            var before = QueryJobAccounting();
            if (before.TotalProcesses != 1 || before.ActiveProcesses > 1)
                throw new InvalidOperationException(
                    $"USER32_DIAGNOSTIC_CLEANUP_UNRESOLVED:active={before.ActiveProcesses};total={before.TotalProcesses};job-not-terminated");
            if (!Native.GetProcessTimes(process.Handle, out var creation, out _, out _, out _))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_DIAGNOSTIC_CLEANUP_UNRESOLVED:process-creation-time-query-failed");
            if (creation.Value != process.CreationFileTime)
                throw new InvalidOperationException(
                    "USER32_DIAGNOSTIC_CLEANUP_UNRESOLVED:process-incarnation-mismatch");

            var processWait = Native.WaitForSingleObject(process.Handle, 0);
            if (before.ActiveProcesses == 1 && processWait == WaitTimeout)
            {
                if (!Native.TerminateProcess(process.Handle, 0xE005))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "Could not terminate the exact USER32 diagnostic process.");
                processWait = Native.WaitForSingleObject(process.Handle, (uint)timeout.TotalMilliseconds);
            }

            if (processWait != WaitObject0)
                throw new InvalidOperationException(
                    "USER32_DIAGNOSTIC_CLEANUP_UNRESOLVED:process-exit-not-observed");

            var after = QueryJobAccounting();
            if (after.ActiveProcesses != 0 || after.TotalProcesses != 1)
                throw new InvalidOperationException(
                    $"USER32_DIAGNOSTIC_CLEANUP_UNRESOLVED:active={after.ActiveProcesses};total={after.TotalProcesses};job-not-terminated");

            foreach (var admitted in processes)
            {
                if (Native.WaitForSingleObject(admitted.Handle, 0) != WaitObject0)
                    throw new InvalidOperationException(
                        "USER32_DIAGNOSTIC_CLEANUP_UNRESOLVED:retained-process-handle-not-signaled");
            }

            // A Job Object is not a general completion signal when its processes exit normally.
            // Exact process-handle signaling plus ActiveProcesses == 0 is the fence evidence.
            var observedAt = DateTimeOffset.UtcNow;
            var snapshots = processes.Select(item => item.Snapshot()).ToArray();
            registry.RecordFenceObservation(sessionId, launchGeneration, snapshots, observedAt);
            return new FenceObservation(sessionId, jobObjectName, launchGeneration, snapshots, observedAt);
        }
    }

    internal void RetainForUnresolvedCleanup()
    {
        lock (gate)
        {
            ThrowIfDisposed();
            launchClosed = true;
            if (retainedForUnresolvedCleanup) return;
            retainedForUnresolvedCleanup = true;
            RetainedUnresolvedSessions.Add(this);
            registry.RetainForUnresolvedCleanup();
        }
    }

    private JobObjectBasicAccountingInformation QueryJobAccounting()
    {
        lock (gate)
        {
            ThrowIfDisposed();
            if (!Native.QueryJobAccountingInformation(job, JobObjectBasicAccountingInformation,
                    out JobObjectBasicAccountingInformation accounting,
                    (uint)Marshal.SizeOf<JobObjectBasicAccountingInformation>()))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "Could not query Job Object accounting information.");
            return accounting;
        }
    }

    public void CloseLaunchGate()
    {
        lock (gate)
        {
            ThrowIfDisposed();
            launchClosed = true;
        }
    }

    public FenceObservation TerminateAndObserve(TimeSpan timeout)
    {
        EnsureWindows();
        if (timeout <= TimeSpan.Zero || timeout.TotalMilliseconds > uint.MaxValue - 1)
            throw new ArgumentOutOfRangeException(nameof(timeout));
        lock (gate)
        {
            ThrowIfDisposed();
            launchClosed = true;
            var wait = Native.WaitForSingleObject(job, 0);
            if (wait != WaitObject0 && !Native.TerminateJobObject(job, 0xE002))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "Job termination request failed.");
            if (wait != WaitObject0)
                wait = Native.WaitForSingleObject(job, (uint)timeout.TotalMilliseconds);
            if (wait == WaitTimeout) throw new TimeoutException("Job Object did not become signaled before timeout.");
            if (wait != WaitObject0) throw new Win32Exception(Marshal.GetLastWin32Error(), "Job Object completion wait failed.");

            foreach (var process in processes)
            {
                if (Native.WaitForSingleObject(process.Handle, 0) != WaitObject0)
                    throw new InvalidOperationException("A retained process handle is not signaled.");
            }
            var observedAt = DateTimeOffset.UtcNow;
            var snapshots = processes.Select(p => p.Snapshot()).ToArray();
            registry.RecordFenceObservation(sessionId, launchGeneration, snapshots, observedAt);
            return new FenceObservation(sessionId, jobObjectName,
                launchGeneration, snapshots, observedAt);
        }
    }

    private static string Quote(string value) => "\"" + value.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\"";
    private void ThrowIfUnavailable() { ThrowIfDisposed(); if (launchClosed) throw new InvalidOperationException("Launch gate closed."); }
    private void ThrowIfDisposed() { if (disposed) throw new ObjectDisposedException(nameof(WindowsJobSession)); }
    private static void EnsureWindows() { if (!OperatingSystem.IsWindows()) throw new PlatformNotSupportedException("Windows Job Objects require Windows."); }

    public void Dispose()
    {
        lock (gate)
        {
            if (disposed) return;
            launchClosed = true;
            if (retainedForUnresolvedCleanup) return;
            disposed = true;
            job.Dispose(); // KILL_ON_JOB_CLOSE is the final containment backstop.
            foreach (var process in processes) process.Handle.Dispose();
            processes.Clear();
        }
    }
}

public sealed class AdmittedProcess
{
    internal AdmittedProcess(uint processId, uint threadId, long creationFileTime, long launchGeneration, SafeKernelHandle handle)
    {
        ProcessId = processId;
        ThreadId = threadId;
        CreationFileTime = creationFileTime;
        LaunchGeneration = launchGeneration;
        Handle = handle;
    }

    public uint ProcessId { get; }
    public uint ThreadId { get; }
    public long CreationFileTime { get; }
    public long LaunchGeneration { get; }
    internal SafeKernelHandle Handle { get; }
    internal ProcessSnapshot Snapshot() => new(ProcessId, CreationFileTime, LaunchGeneration);
}
public sealed record ProcessSnapshot(uint ProcessId, long CreationFileTime, long LaunchGeneration);
public sealed record JobSessionRecoveryObservation(
    Guid JobSessionId, string JobObjectName, string Disposition, DateTimeOffset ObservedAt);
public sealed record FenceObservation(Guid JobSessionId, string JobObjectName, long ClosedLaunchGeneration,
    IReadOnlyList<ProcessSnapshot> Processes, DateTimeOffset ObservedAt);
internal sealed record DiagnosticJobMembershipObservation(
    uint ProcessId,
    uint ThreadId,
    long CreationFileTime,
    uint TotalProcesses,
    uint ActiveProcesses);

public sealed class SafeKernelHandle : SafeHandleZeroOrMinusOneIsInvalid
{
    public SafeKernelHandle() : base(true) { }
    internal SafeKernelHandle(IntPtr handle) : base(true) => SetHandle(handle);
    protected override bool ReleaseHandle() => Native.CloseHandle(handle);
}
internal sealed class SafeJobHandle : SafeHandleZeroOrMinusOneIsInvalid
{
    public SafeJobHandle() : base(true) { }
    protected override bool ReleaseHandle() => Native.CloseHandle(handle);
}

[StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
internal struct StartupInfo
{
    public int Size;
    public string? Reserved;
    public string? Desktop;
    public string? Title;
    public int X, Y, XSize, YSize, XCountChars, YCountChars, FillAttribute, Flags;
    public short ShowWindow, Reserved2;
    public IntPtr Reserved2Pointer, StdInput, StdOutput, StdError;
}
[StructLayout(LayoutKind.Sequential)]
internal struct ProcessInformation { public IntPtr Process; public IntPtr Thread; public uint ProcessId; public uint ThreadId; }
[StructLayout(LayoutKind.Sequential)]
internal struct FileTime { public uint Low; public uint High; public long Value => ((long)High << 32) | Low; }
[StructLayout(LayoutKind.Sequential)]
internal struct IoCounters { public ulong ReadOperationCount, WriteOperationCount, OtherOperationCount, ReadTransferCount, WriteTransferCount, OtherTransferCount; }
[StructLayout(LayoutKind.Sequential)]
internal struct JobObjectBasicLimitInformation
{
    public long PerProcessUserTimeLimit, PerJobUserTimeLimit;
    public uint LimitFlags;
    public UIntPtr MinimumWorkingSetSize, MaximumWorkingSetSize;
    public uint ActiveProcessLimit;
    public UIntPtr Affinity;
    public uint PriorityClass, SchedulingClass;
}
[StructLayout(LayoutKind.Sequential)]
internal struct JobObjectBasicAccountingInformation
{
    public long TotalUserTime;
    public long TotalKernelTime;
    public long ThisPeriodTotalUserTime;
    public long ThisPeriodTotalKernelTime;
    public uint TotalPageFaultCount;
    public uint TotalProcesses;
    public uint ActiveProcesses;
    public uint TotalTerminatedProcesses;
}
[StructLayout(LayoutKind.Sequential)]
internal struct JobObjectExtendedLimitInformation
{
    public JobObjectBasicLimitInformation BasicLimitInformation;
    public IoCounters IoInfo;
    public UIntPtr ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed;
}
internal static class Native
{
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    internal static extern SafeJobHandle CreateJobObjectW(IntPtr attributes, string? name);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    internal static extern SafeJobHandle OpenJobObjectW(uint desiredAccess,
        [MarshalAs(UnmanagedType.Bool)] bool inheritHandle, string name);
    [DllImport("kernel32.dll", SetLastError = true)]
    internal static extern SafeKernelHandle OpenProcess(uint desiredAccess,
        [MarshalAs(UnmanagedType.Bool)] bool inheritHandle, uint processId);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool SetInformationJobObject(SafeJobHandle job, uint infoClass,
        ref JobObjectExtendedLimitInformation info, uint length);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool QueryInformationJobObject(SafeJobHandle job, uint infoClass,
        out JobObjectExtendedLimitInformation info, uint length);
    [DllImport("kernel32.dll", SetLastError = true, EntryPoint = "QueryInformationJobObject")]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool QueryJobAccountingInformation(SafeJobHandle job, uint infoClass,
        out JobObjectBasicAccountingInformation info, uint length);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool IsProcessInJob(IntPtr process, IntPtr job, [MarshalAs(UnmanagedType.Bool)] out bool result);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool IsProcessInJob(
        SafeKernelHandle process, SafeJobHandle job, [MarshalAs(UnmanagedType.Bool)] out bool result);
    [DllImport("kernel32.dll")]
    internal static extern IntPtr GetCurrentProcess();
    [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool CreateProcessWithTokenW(
        SafeKernelHandle token, uint logonFlags, string applicationName, StringBuilder commandLine,
        uint creationFlags, IntPtr environment, string? currentDirectory, ref StartupInfo startup,
        out ProcessInformation processInformation);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool CreateProcessW(string applicationName, StringBuilder commandLine,
        IntPtr processAttributes, IntPtr threadAttributes, [MarshalAs(UnmanagedType.Bool)] bool inheritHandles,
        uint creationFlags, IntPtr environment, string? currentDirectory, ref StartupInfo startup,
        out ProcessInformation processInformation);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool AssignProcessToJobObject(SafeJobHandle job, SafeKernelHandle process);
    [DllImport("kernel32.dll", SetLastError = true)]
    internal static extern uint ResumeThread(SafeKernelHandle thread);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool GetProcessTimes(SafeKernelHandle process, out FileTime creation,
        out FileTime exit, out FileTime kernel, out FileTime user);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool TerminateJobObject(SafeJobHandle job, uint exitCode);
    [DllImport("kernel32.dll", SetLastError = true)]
    internal static extern uint WaitForSingleObject(SafeHandle handle, uint milliseconds);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool GetExitCodeProcess(SafeKernelHandle process, out uint exitCode);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool TerminateProcess(SafeKernelHandle process, uint exitCode);
    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool CloseHandle(IntPtr handle);
}
