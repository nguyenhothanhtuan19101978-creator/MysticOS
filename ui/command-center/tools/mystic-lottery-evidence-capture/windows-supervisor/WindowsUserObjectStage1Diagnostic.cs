namespace MysticOS.WindowsSupervisor;

internal static class WindowsUserObjectStage1Diagnostic
{
    private static readonly TimeSpan CleanupTimeout = TimeSpan.FromSeconds(10);

    internal static int Run(string journalDirectory)
    {
        WindowsProcessIncarnationRegistry? registry = null;
        WindowsJobSession? session = null;
        AdmittedProcess? process = null;
        var fenced = false;
        var retained = false;
        var exitCode = 1;

        try
        {
            EnsureWindows();
            ArgumentException.ThrowIfNullOrWhiteSpace(journalDirectory);
            if (!Directory.Exists(journalDirectory))
                throw new DirectoryNotFoundException("USER32_STAGE1_JOURNAL_DIRECTORY_MISSING");

            var manifest = WindowsDeploymentTrustLoader.LoadAndVerify();
            Console.WriteLine("USER32_STAGE1_DEPLOYMENT_TRUST=PASS");

            var preflight = WindowsWorkerLaunchPreflight.InspectCurrentProcessToken();
            if (!preflight.IsAllowed)
                throw new UnauthorizedAccessException(preflight.ErrorCode);
            Console.WriteLine("USER32_STAGE1_SUPERVISOR_TOKEN_PREFLIGHT=PASS");

            using var workerToken =
                WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken(emitDiagnostics: false);
            if (workerToken.IsInvalid || workerToken.IsClosed)
                throw new UnauthorizedAccessException("USER32_STAGE1_WORKER_TOKEN_INVALID");
            var workerIdentity =
                WindowsWorkerTokenProvider.ReadVerifiedPrimaryTokenIdentity(workerToken);
            Console.WriteLine("USER32_STAGE1_WORKER_TOKEN=PASS");
            Console.WriteLine("USER32_STAGE1_WORKER_USER_SID=" + workerIdentity.UserSid);
            Console.WriteLine("USER32_STAGE1_WORKER_LOGON_SID=" + workerIdentity.LogonSid);

            var baseline = WindowsWindowStationDesktopSnapshot.CaptureCurrent();
            var desktopPath = baseline.GetDesktopPath();
            WriteSnapshot("BEFORE", baseline);
            Console.WriteLine("USER32_STAGE1_BASELINE_SNAPSHOT=PASS");
            Console.WriteLine("USER32_STAGE1_LAUNCH_DESKTOP_EXPLICIT=PASS");

            var fullJournalDirectory = Path.GetFullPath(journalDirectory);
            registry = new WindowsProcessIncarnationRegistry(
                Path.Combine(fullJournalDirectory, "incarnations.jsonl"));
            session = new WindowsJobSession(registry);
            if (!session.VerifyContainmentPolicy())
                throw new InvalidOperationException("USER32_STAGE1_JOB_CONTAINMENT_POLICY_INVALID");
            if (session.GetActiveProcessCount() != 0)
                throw new InvalidOperationException("USER32_STAGE1_JOB_NOT_EMPTY_BEFORE_LAUNCH");
            Console.WriteLine("USER32_STAGE1_JOB_EMPTY_BEFORE_LAUNCH=PASS");

            using var environmentBlock = WindowsWorkerEnvironmentBlock.Create();
            process = session.LaunchDiagnosticSuspendedWithoutResume(
                manifest.NodeExecutablePath,
                "--version",
                manifest.WorkingDirectory,
                workerToken,
                environmentBlock,
                desktopPath);
            Console.WriteLine("USER32_STAGE1_PROCESS_ID=" + process.ProcessId);
            Console.WriteLine("USER32_STAGE1_THREAD_ID=" + process.ThreadId);
            Console.WriteLine("USER32_STAGE1_PROCESS_CREATION_FILETIME=" + process.CreationFileTime);
            Console.WriteLine("USER32_STAGE1_LAUNCH=PASS;CREATE_SUSPENDED=TRUE;RESUME_THREAD=NOT_CALLED");

            var membership = session.VerifyDiagnosticProcessMembership(process);
            Console.WriteLine(
                $"USER32_STAGE1_JOB_MEMBERSHIP=PASS;PID={membership.ProcessId};" +
                $"THREAD_ID={membership.ThreadId};ACTIVE={membership.ActiveProcesses};" +
                $"TOTAL={membership.TotalProcesses}");

            Console.WriteLine(
                $"USER32_STAGE1_CHILD_THREAD_DESKTOP_QUERY_BEGIN;PID={process.ProcessId};THREAD_ID={process.ThreadId}");
            var after = WindowsWindowStationDesktopSnapshot.CaptureForThread(process.ThreadId);
            WriteSnapshot("AFTER", after);
            var childDesktopMatchesBaseline = baseline.Desktop == after.Desktop;
            Console.WriteLine(
                childDesktopMatchesBaseline
                    ? $"USER32_STAGE1_CHILD_THREAD_DESKTOP=PASS;THREAD_ID={process.ThreadId};MATCHES_REQUESTED=TRUE"
                    : $"USER32_STAGE1_CHILD_THREAD_DESKTOP=FAIL;THREAD_ID={process.ThreadId};MATCHES_REQUESTED=FALSE");
            var descriptorsInvariant = baseline.IsInvariantWith(after);
            Console.WriteLine(
                descriptorsInvariant
                    ? "USER32_STAGE1_WINDOW_OBJECT_SECURITY_INVARIANT=PASS"
                    : "USER32_STAGE1_WINDOW_OBJECT_SECURITY_INVARIANT=FAIL");
            Console.WriteLine("USER32_STAGE1_SACL=NOT_CAPTURED");

            var fence = session.TerminateDiagnosticProcessAndObserve(process, CleanupTimeout);
            fenced = true;
            if (fence.Processes.Count != 1 ||
                fence.Processes[0].ProcessId != process.ProcessId ||
                fence.Processes[0].CreationFileTime != process.CreationFileTime ||
                fence.Processes[0].LaunchGeneration != process.LaunchGeneration ||
                fence.JobSessionId != session.SessionId)
                throw new InvalidDataException("USER32_STAGE1_TERMINATED_PROCESS_IDENTITY_MISMATCH");
            Console.WriteLine(
                "USER32_STAGE1_SUSPENDED_PROCESS_TERMINATED=PASS;EXACT_INCARNATION=TRUE");
            Console.WriteLine("USER32_STAGE1_JOB_FENCE=PASS;ACTIVE_PROCESSES=0;JOB_SIGNALED=TRUE");

            if (!childDesktopMatchesBaseline)
                throw new InvalidDataException("USER32_STAGE1_CHILD_THREAD_DESKTOP_MISMATCH");
            if (!descriptorsInvariant)
                throw new InvalidDataException("USER32_STAGE1_WINDOW_OBJECT_SECURITY_CHANGED");
            Console.WriteLine(
                "USER32_STAGE1=PASS;SECURITY_DESCRIPTOR_INVARIANT=TRUE;" +
                "PROCESS_TERMINATED_WHILE_SUSPENDED=TRUE;USER32_DLL_INITIALIZATION=NOT_TESTED");
            exitCode = 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"USER32_STAGE1=FAIL_CLOSED:{error.GetType().Name}:{error.Message};" +
                DescribeFailure(error));
        }
        finally
        {
            if (session is not null && process is not null &&
                !fenced && !session.HasUnresolvedCleanup)
            {
                try
                {
                    _ = session.TerminateDiagnosticProcessAndObserve(process, CleanupTimeout);
                    fenced = true;
                    Console.WriteLine("USER32_STAGE1_FINALLY_PROCESS_FENCE=PASS");
                }
                catch (Exception cleanupError)
                {
                    Console.Error.WriteLine(
                        $"USER32_STAGE1_FINALLY_PROCESS_FENCE=UNRESOLVED:{cleanupError.GetType().Name}:" +
                        $"{cleanupError.Message};{DescribeFailure(cleanupError)}");
                }
            }

            if (session is not null &&
                (session.HasUnresolvedCleanup || (process is not null && !fenced)))
            {
                retained = true;
                try
                {
                    if (!session.HasUnresolvedCleanup)
                        session.RetainForUnresolvedCleanup();
                    Console.Error.WriteLine(
                        "USER32_STAGE1_CLEANUP=UNRESOLVED;PROCESS_AND_JOB_HANDLES_RETAINED");
                }
                catch (Exception retainError)
                {
                    Console.Error.WriteLine(
                        $"USER32_STAGE1_HANDLE_RETENTION=FAILED:{retainError.GetType().Name}:" +
                        $"{retainError.Message};{DescribeFailure(retainError)}");
                }
            }

            if (!retained)
            {
                session?.Dispose();
                registry?.Dispose();
            }
        }

        return exitCode;
    }

    private static string DescribeFailure(Exception error)
    {
        var nativeError = error is System.ComponentModel.Win32Exception win32
            ? $";WIN32_ERROR={win32.NativeErrorCode}"
            : ";WIN32_ERROR=NOT_APPLICABLE";
        return nativeError + $";HRESULT=0x{error.HResult:X8}";
    }

    private static void WriteSnapshot(
        string phase, WindowsWindowStationDesktopSnapshot snapshot)
    {
        WriteObjectSnapshot(phase, snapshot.WindowStation);
        WriteObjectSnapshot(phase, snapshot.Desktop);
    }

    private static void WriteObjectSnapshot(
        string phase, WindowsUserObjectSecuritySnapshot snapshot)
    {
        var prefix = $"USER32_STAGE1_{phase}_{snapshot.ObjectKind.ToUpperInvariant()}";
        Console.WriteLine($"{prefix}_NAME={snapshot.Name}");
        Console.WriteLine($"{prefix}_TYPE={snapshot.Type}");
        Console.WriteLine($"{prefix}_USER_SID={snapshot.UserSid}");
        Console.WriteLine($"{prefix}_OWNER_SID={snapshot.OwnerSid}");
        Console.WriteLine($"{prefix}_GROUP_SID={snapshot.GroupSid}");
        Console.WriteLine($"{prefix}_SECURITY_DESCRIPTOR_CONTROL=0x{snapshot.SecurityDescriptorControl:X4}");
        Console.WriteLine($"{prefix}_SECURITY_DESCRIPTOR_REVISION={snapshot.SecurityDescriptorRevision}");
        Console.WriteLine($"{prefix}_OWNER_GROUP_DACL_SDDL={snapshot.SecurityDescriptorSddl}");
    }

    private static void EnsureWindows()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The Stage 1 diagnostic requires Windows.");
    }
}
