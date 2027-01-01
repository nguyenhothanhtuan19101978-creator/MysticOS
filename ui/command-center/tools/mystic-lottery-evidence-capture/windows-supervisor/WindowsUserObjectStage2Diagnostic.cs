using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.Win32.SafeHandles;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsUserObjectStage2Diagnostic
{
    private static readonly TimeSpan ProcessTimeout = TimeSpan.FromSeconds(15);
    private static readonly TimeSpan CleanupTimeout = TimeSpan.FromSeconds(10);
    private static readonly Regex DigestPattern = new("^[0-9a-f]{64}$", RegexOptions.CultureInvariant);

    internal static int Run(string journalDirectory, string probePath, string expectedProbeSha256)
    {
        WindowsProcessIncarnationRegistry? registry = null;
        WindowsJobSession? session = null;
        AdmittedProcess? process = null;
        var fenced = false;
        var retained = false;
        var success = false;
        var outputCaptureSucceeded = false;
        WindowsDiagnosticOutputCapture? outputCapture = null;
        Task<WindowsDiagnosticOutputResult>? outputReadTask = null;

        try
        {
            EnsureWindows();
            ArgumentException.ThrowIfNullOrWhiteSpace(journalDirectory);
            ArgumentException.ThrowIfNullOrWhiteSpace(probePath);
            ArgumentException.ThrowIfNullOrWhiteSpace(expectedProbeSha256);
            if (!Directory.Exists(journalDirectory))
                throw new DirectoryNotFoundException("USER32_STAGE2_JOURNAL_DIRECTORY_MISSING");

            using var probeArtifact = ValidateProbeArtifact(probePath, expectedProbeSha256);
            var fullProbePath = probeArtifact.FullPath;
            Console.WriteLine("USER32_STAGE2_PROBE_ARTIFACT_HASH=PASS;FILE_AND_PARENT_PATH_LOCKS_HELD=TRUE");

            _ = WindowsDeploymentTrustLoader.LoadAndVerify();
            Console.WriteLine("USER32_STAGE2_DEPLOYMENT_TRUST=PASS");

            var preflight = WindowsWorkerLaunchPreflight.InspectCurrentProcessToken();
            if (!preflight.IsAllowed)
                throw new UnauthorizedAccessException(preflight.ErrorCode);
            Console.WriteLine("USER32_STAGE2_SUPERVISOR_TOKEN_PREFLIGHT=PASS");

            using var workerToken =
                WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken(emitDiagnostics: false);
            if (workerToken.IsInvalid || workerToken.IsClosed)
                throw new UnauthorizedAccessException("USER32_STAGE2_WORKER_TOKEN_INVALID");
            var workerIdentity =
                WindowsWorkerTokenProvider.ReadVerifiedPrimaryTokenIdentity(workerToken);
            Console.WriteLine("USER32_STAGE2_WORKER_TOKEN=PASS");
            WindowsWorkerTokenProvider.VerifyDiagnosticProbeDaclAccess(workerToken, fullProbePath);
            Console.WriteLine("USER32_STAGE2_WORKER_ACCESS_PREFLIGHT=PASS;SCOPE=DACL_AND_MIC;MIC_EVALUATED=TRUE");
            Console.WriteLine("USER32_STAGE2_WORKER_USER_SID=" + workerIdentity.UserSid);
            Console.WriteLine("USER32_STAGE2_WORKER_LOGON_SID=" + workerIdentity.LogonSid);

            var baseline = WindowsWindowStationDesktopSnapshot.CaptureCurrent();
            var desktopPath = baseline.GetDesktopPath();
            WriteSnapshot("BEFORE", baseline);
            Console.WriteLine("USER32_STAGE2_BASELINE_SNAPSHOT=PASS");
            Console.WriteLine("USER32_STAGE2_LAUNCH_DESKTOP=" + desktopPath);

            registry = new WindowsProcessIncarnationRegistry(
                Path.Combine(Path.GetFullPath(journalDirectory), "incarnations.jsonl"));
            session = new WindowsJobSession(registry);
            if (!session.VerifyContainmentPolicy())
                throw new InvalidOperationException("USER32_STAGE2_JOB_CONTAINMENT_POLICY_INVALID");
            if (session.GetActiveProcessCount() != 0)
                throw new InvalidOperationException("USER32_STAGE2_JOB_NOT_EMPTY_BEFORE_LAUNCH");
            Console.WriteLine("USER32_STAGE2_JOB_EMPTY_BEFORE_LAUNCH=PASS");

            var expectedChildContext = Convert.ToBase64String(
                Encoding.UTF8.GetBytes(baseline.WindowStation.Name + "\n" + baseline.Desktop.Name));
            using var environmentBlock = WindowsWorkerEnvironmentBlock.CreateUser32Stage2Diagnostic();
            outputCapture = new WindowsDiagnosticOutputCapture();

            process = session.LaunchDiagnosticSuspendedThenResume(
                fullProbePath,
                expectedChildContext,
                Path.GetDirectoryName(fullProbePath),
                workerToken,
                environmentBlock,
                desktopPath,
                outputCapture);
            outputReadTask = outputCapture.ReadOutputAsync();
            probeArtifact.Dispose();
            Console.WriteLine("USER32_STAGE2_PROBE_PATH_LOCK=RELEASED_AFTER_PROCESS_CREATION");

            Console.WriteLine("USER32_STAGE2_PROCESS_ID=" + process.ProcessId);
            WriteStageDiagnostic(journalDirectory, "child-admitted",
                $"jobSessionId={session.SessionId};generation={process.LaunchGeneration};pid={process.ProcessId};creationFileTime={process.CreationFileTime}");
            Console.WriteLine("USER32_STAGE2_THREAD_ID=" + process.ThreadId);
            Console.WriteLine("USER32_STAGE2_LAUNCH=PASS;CREATE_SUSPENDED=TRUE;RESUME_THREAD_CALLED_ONCE=TRUE");

            if (!session.WaitForProcessExit(process, TimeSpan.Zero))
            {
                if (!Native.ProcessIdToSessionId((uint)Environment.ProcessId, out var supervisorSessionId) ||
                    !Native.ProcessIdToSessionId(process.ProcessId, out var childSessionId))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_PROCESS_SESSION_QUERY_FAILED");
                if (supervisorSessionId != childSessionId)
                    throw new InvalidDataException(
                        $"USER32_STAGE2_PROCESS_SESSION_MISMATCH:supervisor={supervisorSessionId};child={childSessionId}");
                Console.WriteLine(
                    $"USER32_STAGE2_PROCESS_SESSION=PASS;SESSION_ID={childSessionId}");
            }

            if (!session.WaitForProcessExit(process, ProcessTimeout))
            {
                Console.Error.WriteLine("USER32_STAGE2_PROBE_TIMEOUT=FAIL");
                _ = session.TerminateDiagnosticProcessAndObserve(process, CleanupTimeout);
                fenced = true;
                Console.WriteLine("USER32_STAGE2_JOB_FENCE=PASS;ACTIVE_PROCESSES=0;EXACT_PROCESS_HANDLE_SIGNALED=TRUE");
                throw new TimeoutException("USER32_STAGE2_PROBE_TIMEOUT");
            }

            var exitCode = session.WaitForProcessExitAndGetExitCode(process);
            Console.WriteLine($"USER32_STAGE2_CHILD_EXIT_CODE=0x{exitCode:X8}");
            WriteStageDiagnostic(journalDirectory, "child-exited",
                $"jobSessionId={session.SessionId};generation={process.LaunchGeneration};pid={process.ProcessId};exitCode=0x{exitCode:X8}");
            WriteProbeExitInterpretation(exitCode);

            var after = WindowsWindowStationDesktopSnapshot.CaptureCurrent();
            WriteSnapshot("AFTER", after);
            var descriptorsInvariant = baseline.IsInvariantWith(after);
            Console.WriteLine(
                descriptorsInvariant
                    ? "USER32_STAGE2_WINDOW_OBJECT_SECURITY_INVARIANT=PASS"
                    : "USER32_STAGE2_WINDOW_OBJECT_SECURITY_INVARIANT=FAIL");

            var fence = session.TerminateDiagnosticProcessAndObserve(process, CleanupTimeout);
            fenced = true;
            if (fence.Processes.Count != 1 ||
                fence.Processes[0].ProcessId != process.ProcessId ||
                fence.Processes[0].CreationFileTime != process.CreationFileTime ||
                fence.Processes[0].LaunchGeneration != process.LaunchGeneration ||
                fence.JobSessionId != session.SessionId)
                throw new InvalidDataException("USER32_STAGE2_TERMINATED_PROCESS_IDENTITY_MISMATCH");
            Console.WriteLine(
                "USER32_STAGE2_JOB_FENCE=PASS;ACTIVE_PROCESSES=0;EXACT_PROCESS_HANDLE_SIGNALED=TRUE");
            WriteStageDiagnostic(journalDirectory, "job-fenced",
                $"jobSessionId={fence.JobSessionId};generation={process.LaunchGeneration};pid={process.ProcessId};creationFileTime={process.CreationFileTime}");

            if (!descriptorsInvariant)
                throw new InvalidDataException("USER32_STAGE2_WINDOW_OBJECT_SECURITY_CHANGED");
            if (exitCode is not (0 or 1))
                throw new InvalidOperationException("USER32_STAGE2_PROBE_DID_NOT_VALIDATE_USER32");

            Console.WriteLine(
                exitCode == 0
                    ? "USER32_STAGE2=PASS;LOAD_LIBRARY_PROCESS_ATTACH=PASS;PRELOADED_AT_ENTRY=FALSE"
                    : "USER32_STAGE2=PASS;LOAD_LIBRARY_PROCESS_ATTACH=PASS;PRELOADED_AT_ENTRY=TRUE");
            Console.WriteLine("USER32_STAGE2_CHILD_WINDOW_STATION_DESKTOP=PASS");
            Console.WriteLine("USER32_STAGE2_CHILD_USER_OBJECT_SIDS=PASS");
            Console.WriteLine("USER32_STAGE2_SACL=NOT_CAPTURED");
            success = true;
        }
        catch (Exception error)
        {
            WriteStageDiagnostic(journalDirectory, "fail-closed", error.ToString());
            Console.Error.WriteLine(
                $"USER32_STAGE2=FAIL_CLOSED:{error.GetType().Name}:{error.Message};" +
                (error is Win32Exception win32
                    ? $"WIN32_ERROR={win32.NativeErrorCode};"
                    : "WIN32_ERROR=NOT_APPLICABLE;") +
                $"HRESULT=0x{error.HResult:X8}");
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
                    Console.WriteLine("USER32_STAGE2_FINALLY_PROCESS_FENCE=PASS");
                }
                catch (Exception cleanupError)
                {
                    WriteStageDiagnostic(journalDirectory, "finally-process-fence-unresolved", cleanupError.ToString());
                    Console.Error.WriteLine(
                        $"USER32_STAGE2_FINALLY_PROCESS_FENCE=UNRESOLVED:{cleanupError.GetType().Name}:" +
                        $"{cleanupError.Message};HRESULT=0x{cleanupError.HResult:X8}");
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
                    WriteStageDiagnostic(journalDirectory, "cleanup-unresolved",
                        $"jobSessionId={session.SessionId};generation={process?.LaunchGeneration};pid={process?.ProcessId};hasUnresolvedCleanup={session.HasUnresolvedCleanup}");
                    Console.Error.WriteLine(
                        "USER32_STAGE2_CLEANUP=UNRESOLVED;PROCESS_AND_JOB_HANDLES_RETAINED");
                }
                catch (Exception retainError)
                {
                    Console.Error.WriteLine(
                        $"USER32_STAGE2_HANDLE_RETENTION=FAILED:{retainError.GetType().Name}:{retainError.Message}");
                }
            }

            if (outputReadTask is not null)
            {
                try
                {
                    var capturedOutput = outputReadTask
                        .WaitAsync(TimeSpan.FromSeconds(5))
                        .GetAwaiter()
                        .GetResult();
                    var outputDetails =
                        $"capturedBytes={capturedOutput.CapturedBytes};totalBytes={capturedOutput.TotalBytes};truncated={capturedOutput.Truncated}" +
                        Environment.NewLine + capturedOutput.Text;
                    if (!WriteStageDiagnostic(journalDirectory, "child-standard-output", outputDetails))
                        throw new IOException("USER32_STAGE2_STANDARD_OUTPUT_LOG_WRITE_FAILED");

                    outputCaptureSucceeded = true;
                    Console.WriteLine(
                        $"USER32_STAGE2_STANDARD_OUTPUT_CAPTURE=PASS;CAPTURED_BYTES={capturedOutput.CapturedBytes};" +
                        $"TOTAL_BYTES={capturedOutput.TotalBytes};TRUNCATED={capturedOutput.Truncated}");
                }
                catch (Exception outputError)
                {
                    try { outputCapture?.Dispose(); } catch { }
                    try { _ = outputReadTask.Wait(TimeSpan.FromSeconds(1)); } catch { }
                    WriteStageDiagnostic(journalDirectory, "child-standard-output-capture-failed",
                        $"{outputError.GetType().Name}:{outputError.Message};HRESULT=0x{outputError.HResult:X8}");
                    Console.Error.WriteLine(
                        $"USER32_STAGE2_STANDARD_OUTPUT_CAPTURE=FAIL:{outputError.GetType().Name}:{outputError.Message}");
                }
            }

            try { outputCapture?.Dispose(); }
            catch (Exception outputDisposeError)
            {
                outputCaptureSucceeded = false;
                Console.Error.WriteLine(
                    $"USER32_STAGE2_STANDARD_OUTPUT_DISPOSE=FAIL:{outputDisposeError.GetType().Name}:{outputDisposeError.Message}");
            }

            if (!retained)
            {
                session?.Dispose();
                registry?.Dispose();
            }
        }

        return success && (outputReadTask is null || outputCaptureSucceeded) ? 0 : 1;
    }

    private static ProbeArtifactLease ValidateProbeArtifact(string path, string expectedSha256)
    {
        if (!DigestPattern.IsMatch(expectedSha256))
            throw new InvalidDataException("USER32_STAGE2_PROBE_SHA256_INVALID");

        var fullPath = Path.GetFullPath(path);
        if (!StringComparer.OrdinalIgnoreCase.Equals(fullPath, path))
            throw new InvalidDataException("USER32_STAGE2_PROBE_PATH_NOT_CANONICAL");

        var containingDirectory = new FileInfo(fullPath).Directory
            ?? throw new InvalidDataException("USER32_STAGE2_PROBE_PARENT_DIRECTORY_MISSING");
        var directoryHandles = new List<SafeFileHandle>();
        SafeFileHandle? fileHandle = null;
        FileStream? fileStream = null;
        try
        {
            const uint fileReadAttributes = 0x00000080;
            const uint genericRead = 0x80000000;
            const uint shareReadOnly = 0x00000001;
            const uint openExisting = 3;
            const uint openReparsePoint = 0x00200000;
            const uint backupSemantics = 0x02000000;
            const uint directoryAttribute = 0x00000010;
            const uint reparsePointAttribute = 0x00000400;

            var directoryHandle = Native.CreateFileW(
                containingDirectory.FullName, fileReadAttributes, shareReadOnly, IntPtr.Zero,
                openExisting, backupSemantics | openReparsePoint, IntPtr.Zero);
            if (directoryHandle.IsInvalid)
            {
                var error = Marshal.GetLastWin32Error();
                directoryHandle.Dispose();
                throw new Win32Exception(error,
                    "USER32_STAGE2_PROBE_DIRECTORY_LOCK_FAILED:" + containingDirectory.FullName);
            }
            if (!Native.GetFileInformationByHandle(directoryHandle, out var directoryInformation) ||
                (directoryInformation.FileAttributes & directoryAttribute) == 0 ||
                (directoryInformation.FileAttributes & reparsePointAttribute) != 0)
            {
                var error = Marshal.GetLastWin32Error();
                directoryHandle.Dispose();
                throw new InvalidDataException(
                    "USER32_STAGE2_PROBE_DIRECTORY_NOT_PLAIN_OR_LOCKABLE:" +
                    containingDirectory.FullName + ";WIN32_ERROR=" + error);
            }
            directoryHandles.Add(directoryHandle);

            fileHandle = Native.CreateFileW(
                fullPath, genericRead, shareReadOnly, IntPtr.Zero,
                openExisting, openReparsePoint, IntPtr.Zero);
            if (fileHandle.IsInvalid)
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE2_PROBE_FILE_LOCK_FAILED:" + fullPath);
            if (!Native.GetFileInformationByHandle(fileHandle, out var fileInformation) ||
                (fileInformation.FileAttributes & (directoryAttribute | reparsePointAttribute)) != 0)
                throw new InvalidDataException("USER32_STAGE2_PROBE_FILE_NOT_PLAIN_OR_LOCKABLE:" + fullPath);

            fileStream = new FileStream(fileHandle, FileAccess.Read, 4096, false);
            fileHandle = null;
            var actual = Convert.ToHexString(SHA256.HashData(fileStream)).ToLowerInvariant();
            if (!StringComparer.Ordinal.Equals(actual, expectedSha256))
                throw new InvalidDataException("USER32_STAGE2_PROBE_SHA256_MISMATCH");
            fileStream.Position = 0;

            var lease = new ProbeArtifactLease(fullPath, fileStream, directoryHandles);
            fileStream = null;
            directoryHandles = new List<SafeFileHandle>();
            return lease;
        }
        catch
        {
            fileStream?.Dispose();
            fileHandle?.Dispose();
            foreach (var handle in directoryHandles)
                handle.Dispose();
            throw;
        }
    }

    private sealed class ProbeArtifactLease(
        string fullPath,
        FileStream fileStream,
        IReadOnlyList<SafeFileHandle> directoryHandles) : IDisposable
    {
        private bool _disposed;

        internal string FullPath { get; } = fullPath;

        public void Dispose()
        {
            if (_disposed)
                return;
            _disposed = true;
            fileStream.Dispose();
            foreach (var handle in directoryHandles)
                handle.Dispose();
        }
    }

    private static void WriteProbeExitInterpretation(uint exitCode)
    {
        if ((exitCode & 0xFF000000u) == 0x55000000u)
        {
            var stage = (exitCode >> 16) & 0xFF;
            var error = exitCode & 0xFFFF;
            Console.Error.WriteLine(
                $"USER32_STAGE2_PROBE_FAILURE_STAGE={stage};WIN32_ERROR={error}");
        }
        else if (exitCode == 0xC0000142)
        {
            Console.Error.WriteLine(
                "USER32_STAGE2_PROCESS_STARTUP_DLL_INIT_FAILED=0xC0000142;FAILING_MODULE_NOT_IDENTIFIED_BY_THIS_PROBE");
        }
        else if (exitCode is not (0 or 1))
        {
            Console.Error.WriteLine(
                $"USER32_STAGE2_PROBE_EXIT_UNCLASSIFIED=0x{exitCode:X8}");
        }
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
        var prefix = $"USER32_STAGE2_{phase}_{snapshot.ObjectKind.ToUpperInvariant()}";
        Console.WriteLine($"{prefix}_NAME={snapshot.Name}");
        Console.WriteLine($"{prefix}_TYPE={snapshot.Type}");
        Console.WriteLine($"{prefix}_USER_SID={snapshot.UserSid}");
        Console.WriteLine($"{prefix}_OWNER_SID={snapshot.OwnerSid}");
        Console.WriteLine($"{prefix}_GROUP_SID={snapshot.GroupSid}");
        Console.WriteLine($"{prefix}_SECURITY_DESCRIPTOR_CONTROL=0x{snapshot.SecurityDescriptorControl:X4}");
        Console.WriteLine($"{prefix}_SECURITY_DESCRIPTOR_REVISION={snapshot.SecurityDescriptorRevision}");
        Console.WriteLine($"{prefix}_OWNER_GROUP_DACL_SDDL={snapshot.SecurityDescriptorSddl}");
    }

    private static bool WriteStageDiagnostic(string journalDirectory, string stage, string details)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(journalDirectory) || !Directory.Exists(journalDirectory))
                return false;

            var path = Path.Combine(Path.GetFullPath(journalDirectory), "startup-diagnostics.log");
            var entry = $"[{DateTimeOffset.UtcNow:O}] stage=USER32_STAGE2:{stage}{Environment.NewLine}" +
                $"{details}{Environment.NewLine}---{Environment.NewLine}";
            File.AppendAllText(path, entry, new UTF8Encoding(false));
            return true;
        }
        catch
        {
            // Diagnostic logging must never change fail-closed cleanup behavior.
            return false;
        }
    }

    private static void EnsureWindows()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The Stage 2 diagnostic requires Windows.");
    }

    private static class Native
    {
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true, SetLastError = true)]
        internal static extern SafeFileHandle CreateFileW(
            string fileName, uint desiredAccess, uint shareMode, IntPtr securityAttributes,
            uint creationDisposition, uint flagsAndAttributes, IntPtr templateFile);

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetFileInformationByHandle(
            SafeFileHandle file, out ByHandleFileInformation information);

        [StructLayout(LayoutKind.Sequential)]
        internal struct ByHandleFileInformation
        {
            internal uint FileAttributes;
            internal uint CreationTimeLow;
            internal uint CreationTimeHigh;
            internal uint LastAccessTimeLow;
            internal uint LastAccessTimeHigh;
            internal uint LastWriteTimeLow;
            internal uint LastWriteTimeHigh;
            internal uint VolumeSerialNumber;
            internal uint FileSizeHigh;
            internal uint FileSizeLow;
            internal uint NumberOfLinks;
            internal uint FileIndexHigh;
            internal uint FileIndexLow;
        }

        [System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
        [return: System.Runtime.InteropServices.MarshalAs(System.Runtime.InteropServices.UnmanagedType.Bool)]
        internal static extern bool ProcessIdToSessionId(uint processId, out uint sessionId);
    }
}