using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Principal;

namespace MysticOS.WindowsSupervisor;

public static class WindowsSupervisorServiceHost
{
    public const string ServiceName = "MysticOSSupervisor";
    private const uint ServiceWin32OwnProcess = 0x00000010;
    private const uint ServiceStartPending = 0x00000002;
    private const uint ServiceRunning = 0x00000004;
    private const uint ServiceStopPending = 0x00000003;
    private const uint ServiceStopped = 0x00000001;
    private const uint ServiceAcceptStop = 0x00000001;
    private const uint ServiceAcceptShutdown = 0x00000004;
    private const uint ServiceControlStop = 0x00000001;
    private const uint ServiceControlShutdown = 0x00000005;
    private const uint ServiceControlInterrogate = 0x00000004;
    private static readonly ServiceMainCallback ServiceMainRoot = ServiceMain;
    private static readonly HandlerExCallback HandlerRoot = Handler;
    private static readonly ManualResetEvent StopRequested = new(false);
    private static IntPtr statusHandle;
    private static ServiceStatus status;

    public static int Run()
    {
        if (!OperatingSystem.IsWindows())
            return 3;

        var table = new[]
        {
            new ServiceTableEntry { ServiceName = ServiceName, ServiceProc = ServiceMainRoot },
            new ServiceTableEntry { ServiceName = null, ServiceProc = null }
        };

        if (!Native.StartServiceCtrlDispatcherW(table))
        {
            var error = Marshal.GetLastWin32Error();
            Console.Error.WriteLine($"WINDOWS_SERVICE_DISPATCHER=FAILED:{error}");
            return error == 1063 ? 2 : 1;
        }

        return 0;
    }

    private static void ServiceMain(uint argumentCount, IntPtr arguments) =>
        ServiceMainAsync(argumentCount, arguments).GetAwaiter().GetResult();

    private static async Task ServiceMainAsync(uint argumentCount, IntPtr arguments)
    {
        statusHandle = Native.RegisterServiceCtrlHandlerExW(ServiceName, HandlerRoot, IntPtr.Zero);
        if (statusHandle == IntPtr.Zero)
            return;

        SetStatus(ServiceStartPending, 0, 30_000, 1);
        var stage = "identity-check";
        var journalDirectory = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),
            "MysticOS", "Supervisor");
        try
        {
            var identity = WindowsIdentity.GetCurrent().Name;
            if (!StringComparer.OrdinalIgnoreCase.Equals(identity, $@"NT SERVICE\{ServiceName}"))
                throw new UnauthorizedAccessException("Supervisor must run as its dedicated virtual service account.");

            stage = "worker-token-access-probe";
            if (TryConsumeWorkerTokenAccessProbeSignal())
            {
                if (!Directory.Exists(journalDirectory))
                    throw new DirectoryNotFoundException(
                        "The supervisor diagnostic directory must exist before the Worker token access probe.");

                using var standardOutput = new StringWriter();
                using var standardError = new StringWriter();
                var previousOutput = Console.Out;
                var previousError = Console.Error;
                int probeExitCode;
                try
                {
                    Console.SetOut(standardOutput);
                    Console.SetError(standardError);
                    Console.WriteLine(workerTokenAccessProbeSignalAccessDenied
                        ? "WORKER_ACCESS_PROBE_SIGNAL=EVENT_PRESENT_ACCESS_DENIED"
                        : "WORKER_ACCESS_PROBE_SIGNAL=EVENT_PRESENT");
                    probeExitCode = WindowsWorkerTokenProvider.RunWorkerTokenAccessProbe();
                }
                finally
                {
                    Console.SetOut(previousOutput);
                    Console.SetError(previousError);
                }

                var probeLog = $"[{DateTimeOffset.UtcNow:O}] stage=worker-token-access-probe{Environment.NewLine}" +
                    standardOutput + standardError + Environment.NewLine + "---" + Environment.NewLine;
                File.AppendAllText(
                    Path.Combine(journalDirectory, "startup-diagnostics.log"),
                    probeLog, new System.Text.UTF8Encoding(false));
                Console.WriteLine($"SUPERVISOR_WORKER_TOKEN_ACCESS_PROBE_EXIT={probeExitCode}");
                SetStatus(ServiceStopped, 0, 0, checked((uint)probeExitCode));
                return;
            }


            stage = "user32-dacl-diagnostic-probe";
            if (TryConsumeUser32DaclDiagnosticProbeSignal())
            {
                if (!Directory.Exists(journalDirectory))
                    throw new DirectoryNotFoundException(
                        "The supervisor diagnostic directory must exist before the USER32 DACL diagnostic.");

                using var standardOutput = new StringWriter();
                using var standardError = new StringWriter();
                var previousOutput = Console.Out;
                var previousError = Console.Error;
                int probeExitCode;
                try
                {
                    Console.SetOut(standardOutput);
                    Console.SetError(standardError);
                    Console.WriteLine(user32DaclDiagnosticSignalAccessDenied
                        ? "USER32_DACL_DIAGNOSTIC_SIGNAL=EVENT_PRESENT_ACCESS_DENIED"
                        : "USER32_DACL_DIAGNOSTIC_SIGNAL=EVENT_PRESENT");
                    probeExitCode = WindowsWorkerTokenProvider.RunUser32DaclDiagnosticProbe();
                }
                finally
                {
                    Console.SetOut(previousOutput);
                    Console.SetError(previousError);
                }

                var probeLog = $"[{DateTimeOffset.UtcNow:O}] stage=user32-dacl-diagnostic-probe{Environment.NewLine}" +
                    standardOutput + standardError + Environment.NewLine + "---" + Environment.NewLine;
                File.AppendAllText(
                    Path.Combine(journalDirectory, "startup-diagnostics.log"),
                    probeLog, new System.Text.UTF8Encoding(false));
                Console.WriteLine($"SUPERVISOR_USER32_DACL_DIAGNOSTIC_EXIT={probeExitCode}");
                SetStatus(ServiceStopped, 0, 0, checked((uint)probeExitCode));
                return;
            }

            stage = "worker-user32-init-diagnostic-probe";
            if (TryConsumeWorkerUser32InitDiagnosticProbeSignal())
            {
                if (!Directory.Exists(journalDirectory))
                    throw new DirectoryNotFoundException(
                        "The supervisor diagnostic directory must exist before the USER32 initialization diagnostic.");

                using var standardOutput = new StringWriter();
                using var standardError = new StringWriter();
                var previousOutput = Console.Out;
                var previousError = Console.Error;
                int probeExitCode;
                try
                {
                    Console.SetOut(standardOutput);
                    Console.SetError(standardError);
                    Console.WriteLine(workerUser32InitDiagnosticSignalAccessDenied
                        ? "USER32_INIT_DIAGNOSTIC_SIGNAL=EVENT_PRESENT_ACCESS_DENIED"
                        : "USER32_INIT_DIAGNOSTIC_SIGNAL=EVENT_PRESENT");
                    probeExitCode = WindowsWorkerUser32InitRuntimeDiagnostic.Run(journalDirectory);
                }
                finally
                {
                    Console.SetOut(previousOutput);
                    Console.SetError(previousError);
                }

                var probeLog = $"[{DateTimeOffset.UtcNow:O}] stage=worker-user32-init-diagnostic-probe{Environment.NewLine}" +
                    standardOutput + standardError + Environment.NewLine + "---" + Environment.NewLine;
                File.AppendAllText(
                    Path.Combine(journalDirectory, "startup-diagnostics.log"),
                    probeLog, new System.Text.UTF8Encoding(false));
                Console.WriteLine($"SUPERVISOR_USER32_INIT_DIAGNOSTIC_EXIT={probeExitCode}");
                SetStatus(ServiceStopped, 0, 0, checked((uint)probeExitCode));
                return;
            }

            stage = "worker-node-startup-probe";
            if (TryConsumeWorkerNodeStartupProbeSignal())
            {
                if (!Directory.Exists(journalDirectory))
                    throw new DirectoryNotFoundException(
                        "The supervisor diagnostic directory must exist before the Worker Node startup probe.");

                using var standardOutput = new StringWriter();
                using var standardError = new StringWriter();
                var previousOutput = Console.Out;
                var previousError = Console.Error;
                int probeExitCode;
                try
                {
                    Console.SetOut(standardOutput);
                    Console.SetError(standardError);
                    Console.WriteLine(workerNodeStartupProbeSignalAccessDenied
                        ? "WORKER_NODE_PROBE_SIGNAL=EVENT_PRESENT_ACCESS_DENIED"
                        : "WORKER_NODE_PROBE_SIGNAL=EVENT_PRESENT");
                    probeExitCode = RunWorkerNodeStartupProbe(journalDirectory);
                }
                finally
                {
                    Console.SetOut(previousOutput);
                    Console.SetError(previousError);
                }

                var probeLog = $"[{DateTimeOffset.UtcNow:O}] stage=worker-node-startup-probe{Environment.NewLine}" +
                    standardOutput + standardError + Environment.NewLine + "---" + Environment.NewLine;
                File.AppendAllText(
                    Path.Combine(journalDirectory, "startup-diagnostics.log"),
                    probeLog, new System.Text.UTF8Encoding(false));
                Console.WriteLine($"SUPERVISOR_WORKER_NODE_STARTUP_PROBE_EXIT={probeExitCode}");
                SetStatus(ServiceStopped, 0, 0, checked((uint)probeExitCode));
                return;
            }

            stage = "worker-token-acquisition-probe";
            if (TryConsumeWorkerTokenAcquisitionProbeSignal())
            {
                if (!Directory.Exists(journalDirectory))
                    throw new DirectoryNotFoundException(
                        "The supervisor diagnostic directory must exist before the Worker token acquisition probe.");

                using var standardOutput = new StringWriter();
                using var standardError = new StringWriter();
                var previousOutput = Console.Out;
                var previousError = Console.Error;
                int probeExitCode;
                try
                {
                    Console.SetOut(standardOutput);
                    Console.SetError(standardError);
                    Console.WriteLine(workerTokenProbeSignalAccessDenied
                        ? "WORKER_TOKEN_PROBE_SIGNAL=EVENT_PRESENT_ACCESS_DENIED"
                        : "WORKER_TOKEN_PROBE_SIGNAL=EVENT_SIGNALED");
                    probeExitCode = WindowsWorkerTokenProvider.RunTokenAcquisitionProbe();
                }
                finally
                {
                    Console.SetOut(previousOutput);
                    Console.SetError(previousError);
                }

                var probeLog = $"[{DateTimeOffset.UtcNow:O}] stage=worker-token-acquisition-probe{Environment.NewLine}" +
                    standardOutput + standardError + Environment.NewLine + "---" + Environment.NewLine;
                File.AppendAllText(
                    Path.Combine(journalDirectory, "startup-diagnostics.log"),
                    probeLog, new System.Text.UTF8Encoding(false));
                Console.WriteLine($"SUPERVISOR_WORKER_TOKEN_PROBE_EXIT={probeExitCode}");
                SetStatus(ServiceStopped, 0, 0, checked((uint)probeExitCode));
                return;
            }

            stage = "deployment-trust-verification";
            var deploymentManifest = WindowsDeploymentTrustLoader.LoadAndVerify();
            Console.WriteLine($"WINDOWS_DEPLOYMENT_TRUST=PASS:{deploymentManifest.DeploymentId}");

            stage = "token-preflight";
            var tokenPreflight = WindowsWorkerLaunchPreflight.InspectCurrentProcessToken();
            if (!tokenPreflight.IsAllowed)
            {
                Console.Error.WriteLine($"WINDOWS_SUPERVISOR_TOKEN_PREFLIGHT=FAIL:{tokenPreflight.ErrorCode}");
                throw new UnauthorizedAccessException(tokenPreflight.ErrorCode);
            }
            Console.WriteLine("WINDOWS_SUPERVISOR_TOKEN_PREFLIGHT=PASS");

            stage = "worker-token-acquisition";
            using var workerToken = WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken();
            if (workerToken.IsInvalid || workerToken.IsClosed)
                throw new UnauthorizedAccessException("WORKER_PRIMARY_TOKEN_INVALID");
            Console.WriteLine("WINDOWS_WORKER_TOKEN_PREFLIGHT=PASS");

            stage = "journal-directory-validation";
            EnsureExistingPrivateDirectory(journalDirectory);
            var journalPath = Path.Combine(journalDirectory, "incarnations.jsonl");

            stage = "journal-open";
            using var registry = new WindowsProcessIncarnationRegistry(journalPath);
            stage = "crash-recovery";
            var recoveredSessions = WindowsJobSession.RecoverUnfencedSessions(
                registry, TimeSpan.FromSeconds(25));
            if (recoveredSessions.Count > 0)
                Console.Error.WriteLine($"WINDOWS_SUPERVISOR_CRASH_RECOVERY=PASS:{recoveredSessions.Count}");

            stage = "job-session-initialization";
            using var session = new WindowsJobSession(registry);
            stage = "job-containment-verification";
            if (!session.VerifyContainmentPolicy())
                throw new InvalidOperationException("The supervisor Job Object policy is not compliant.");

            stage = "production-config-object-root-validation";
            var objectRoot = WindowsProductionConfig.ResolveVerifiedObjectRoot(
                deploymentManifest.ConfigPath,
                deploymentManifest.ConfigSha256);
            Console.WriteLine("WINDOWS_PRODUCTION_CONFIG_OBJECT_ROOT=PASS");
            var publicationPipeName = WindowsObjectPublicationPipeServer.CreatePipeName();
            var commandPipeName = WindowsWorkerCommandPipeServer.CreatePipeName();
            var publicationPipePath = WindowsObjectPublicationPipeServer.CreateClientPipePath(publicationPipeName);
            var commandPipePath = WindowsWorkerCommandPipeServer.CreateClientPipePath(commandPipeName);

            stage = "publication-endpoint-preflight";
            using var publicationServer = new WindowsObjectPublicationPipeServer(
                publicationPipeName, objectRoot);
            stage = "worker-command-endpoint-preflight";
            using var commandPipeServer = new WindowsWorkerCommandPipeServer(commandPipeName);
            using var environmentBlock = WindowsWorkerEnvironmentBlock.Create(
                publicationPipePath, commandPipePath);

            stage = "worker-launch";
            EnsureStartupNotStopped(StopRequested);
            var workerArguments = QuoteArgument(deploymentManifest.WorkerBundlePath) +
                " --config " + QuoteArgument(deploymentManifest.ConfigPath);
            var worker = session.LaunchSuspendedThenResume(
                deploymentManifest.NodeExecutablePath,
                workerArguments,
                deploymentManifest.WorkingDirectory,
                workerToken,
                environmentBlock);
            Console.WriteLine($"WINDOWS_WORKER_PROCESS_ADMITTED=PASS:{worker.ProcessId}");

            using var startupStop = new CancellationTokenSource();
            var stopRegistration = ThreadPool.RegisterWaitForSingleObject(
                StopRequested, (_, _) => startupStop.Cancel(), null, Timeout.Infinite, executeOnlyOnce: true);
            using var publicationStop = new CancellationTokenSource();
            var publicationTask = publicationServer.RunAsync(worker, publicationStop.Token);
            WindowsWorkerCommandPipeConnection? workerCommandConnection = null;
            WindowsSupervisorControlPipeServer? controlServer = null;
            WindowsSupervisorControlPipeConnection? controlConnection = null;
            WindowsSupervisorControlClient? controlClient = null;
            Task? relayTask = null;
            var workerExitTask = Task.Run(() =>
                session.WaitForProcessExitAndGetExitCode(worker));
            var workerFenced = false;

            try
            {
                stage = "worker-command-authenticated-connect";
                using var workerConnectionStop =
                    CancellationTokenSource.CreateLinkedTokenSource(startupStop.Token);
                var workerConnectionTask = commandPipeServer.WaitForWorkerConnectionAsync(
                    worker, workerConnectionStop.Token, phase => stage = phase);
                var workerConnectionTimeoutTask = Task.Delay(
                    TimeSpan.FromSeconds(30), startupStop.Token);
                var connectionCompletion = await Task.WhenAny(
                    workerConnectionTask, workerExitTask, workerConnectionTimeoutTask)
                    .ConfigureAwait(false);

                if (startupStop.IsCancellationRequested)
                    throw new OperationCanceledException(startupStop.Token);

                if (connectionCompletion == workerExitTask)
                {
                    await CancelAndObserveWorkerConnectionWaitAsync(
                        workerConnectionTask, workerConnectionStop).ConfigureAwait(false);
                    var exitCode = await workerExitTask.ConfigureAwait(false);
                    throw new InvalidOperationException(
                        $"WORKER_EXITED_BEFORE_COMMAND_PIPE_CONNECT:pid={worker.ProcessId}:" +
                        $"creationFileTime={worker.CreationFileTime}:exitCode={exitCode}");
                }

                if (connectionCompletion == workerConnectionTimeoutTask)
                {
                    await CancelAndObserveWorkerConnectionWaitAsync(
                        workerConnectionTask, workerConnectionStop).ConfigureAwait(false);
                    throw new TimeoutException(
                        $"WORKER_COMMAND_PIPE_CONNECT_TIMEOUT:pid={worker.ProcessId}:" +
                        $"creationFileTime={worker.CreationFileTime}:timeoutMs=30000");
                }

                workerCommandConnection = await workerConnectionTask.ConfigureAwait(false);
                Console.WriteLine("WINDOWS_WORKER_COMMAND_AUTHENTICATION=PASS");

                stage = "supervisor-control-loopback";
                controlServer = new WindowsSupervisorControlPipeServer();
                controlConnection = await controlServer.ConnectLoopbackAsync(startupStop.Token)
                    .ConfigureAwait(false);
                var readyValidated = new TaskCompletionSource<bool>(
                    TaskCreationOptions.RunContinuationsAsynchronously);

                stage = "worker-ready-and-control-relay";
                relayTask = WindowsSupervisorControlPipeProtocol.RunRelayAsync(
                    controlConnection,
                    workerCommandConnection.Pipe,
                    worker.ProcessId,
                    deploymentManifest,
                    workerCommandConnection.InitialReadyFrame,
                    CancellationToken.None,
                    () => readyValidated.TrySetResult(true));
                var firstCompletion = await Task.WhenAny(
                    readyValidated.Task, relayTask, workerExitTask)
                    .WaitAsync(TimeSpan.FromSeconds(30), startupStop.Token).ConfigureAwait(false);
                if (firstCompletion == workerExitTask)
                {
                    var exitCode = await workerExitTask.ConfigureAwait(false);
                    throw new InvalidOperationException(
                        $"WORKER_EXITED_BEFORE_READY_VALIDATION:pid={worker.ProcessId}:exitCode={exitCode}");
                }
                if (firstCompletion != readyValidated.Task)
                {
                    await relayTask.ConfigureAwait(false);
                    throw new InvalidOperationException("WORKER_RELAY_ENDED_BEFORE_READY");
                }
                await readyValidated.Task.ConfigureAwait(false);
                Console.WriteLine("WINDOWS_WORKER_READY_VALIDATION=PASS");

                controlClient = new WindowsSupervisorControlClient(controlConnection);
                ControlClient = controlClient;
                stage = "service-running";
                SetStatus(ServiceRunning, ServiceAcceptStop | ServiceAcceptShutdown, 0, 0);

                var stopTask = Task.Delay(Timeout.Infinite, startupStop.Token);
                var runtimeCompletion = await Task.WhenAny(
                    stopTask, relayTask, publicationTask, workerExitTask).ConfigureAwait(false);
                if (runtimeCompletion == workerExitTask)
                {
                    var exitCode = await workerExitTask.ConfigureAwait(false);
                    throw new InvalidOperationException(
                        $"WORKER_EXITED_UNEXPECTEDLY:pid={worker.ProcessId}:exitCode={exitCode}");
                }
                if (runtimeCompletion != stopTask)
                {
                    await runtimeCompletion.ConfigureAwait(false);
                    throw new InvalidOperationException("A worker service channel ended before STOP.");
                }

                stage = "service-stop";
                SetStatus(ServiceStopPending, 0, 30_000, 1);
                session.CloseLaunchGate();

                stage = "control-admission-drain";
                var controlDrained = await controlClient.CloseAdmissionAndDrainAsync(
                    TimeSpan.FromSeconds(25)).ConfigureAwait(false);
                if (!controlDrained)
                {
                    workerFenced = true;
                    Console.Error.WriteLine("WINDOWS_CONTROL_DRAIN=TIMEOUT");
                }
                else
                {
                    await relayTask.WaitAsync(TimeSpan.FromSeconds(10)).ConfigureAwait(false);
                    Console.WriteLine("WINDOWS_CONTROL_RELAY_EOF=PASS");
                    stage = "worker-command-eof";
                    workerCommandConnection.Dispose();
                    workerCommandConnection = null;
                    stage = "worker-process-graceful-exit";
                    if (!session.WaitForProcessExit(worker, TimeSpan.FromSeconds(25)))
                    {
                        workerFenced = true;
                        Console.Error.WriteLine("WINDOWS_WORKER_GRACEFUL_EXIT=TIMEOUT");
                    }
                    else
                    {
                        Console.WriteLine("WINDOWS_WORKER_GRACEFUL_EXIT=PASS");
                    }
                }

                if (workerFenced)
                {
                    stage = "worker-job-fence";
                    workerCommandConnection?.Dispose();
                    workerCommandConnection = null;
                    session.TerminateAndObserve(TimeSpan.FromSeconds(25));
                    Console.Error.WriteLine("WINDOWS_WORKER_DRAIN=FORCED_JOB_FENCE");
                }

                stage = "publication-drain";
                publicationStop.Cancel();
                await publicationTask.WaitAsync(TimeSpan.FromSeconds(10)).ConfigureAwait(false);
                Console.WriteLine("WINDOWS_PUBLICATION_LOOP_STOPPED=PASS");
                if (workerFenced)
                    Console.Error.WriteLine("WINDOWS_SUPERVISOR_DRAIN=INCOMPLETE");
                else
                    Console.WriteLine("WINDOWS_SUPERVISOR_DRAIN=PASS");
                SetStatus(ServiceStopped, 0, 0, workerFenced ? 1u : 0u);
            }
            finally
            {
                ControlClient = null;
                if (controlClient is not null)
                    await controlClient.CloseAdmissionAndDrainAsync(TimeSpan.FromSeconds(2))
                        .ConfigureAwait(false);
                controlClient?.Dispose();
                controlConnection?.Dispose();
                controlServer?.Dispose();
                workerCommandConnection?.Dispose();
                stopRegistration.Unregister(null);
                if (relayTask is not null)
                {
                    try
                    {
                        await relayTask.WaitAsync(TimeSpan.FromSeconds(5)).ConfigureAwait(false);
                    }
                    catch (Exception relayError)
                    {
                        Console.Error.WriteLine($"WINDOWS_CONTROL_RELAY_CLEANUP={relayError.GetType().Name}");
                    }
                }
                publicationStop.Cancel();
                try
                {
                    await publicationTask.WaitAsync(TimeSpan.FromSeconds(10)).ConfigureAwait(false);
                }
                catch (Exception publicationError)
                {
                    Console.Error.WriteLine($"WINDOWS_PUBLICATION_CLEANUP={publicationError.GetType().Name}");
                }
                if (!session.WaitForProcessExit(worker, TimeSpan.Zero))
                {
                    session.CloseLaunchGate();
                    session.TerminateAndObserve(TimeSpan.FromSeconds(25));
                }
                try
                {
                    _ = await workerExitTask.WaitAsync(TimeSpan.FromSeconds(5)).ConfigureAwait(false);
                }
                catch (Exception workerWaitError)
                {
                    Console.Error.WriteLine(
                        $"WINDOWS_WORKER_EXIT_MONITOR={workerWaitError.GetType().Name}:{workerWaitError.Message}");
                }
            }
        }
        catch (OperationCanceledException) when (StopRequested.WaitOne(0))
        {
            Console.WriteLine("WINDOWS_SUPERVISOR_STARTUP_CANCELLED=PASS");
            SetStatus(ServiceStopped, 0, 0, 0);
        }
        catch (Exception error)
        {
            Console.Error.WriteLine($"WINDOWS_SUPERVISOR_SERVICE=FAILED:{error.GetType().Name}:{error.Message}");
            TryWriteStartupDiagnostic(journalDirectory, stage, error);
            try
            {
                SetStatus(ServiceStopped, 0, 0,
                    error is Win32Exception win32 ? (uint)win32.NativeErrorCode : 1);
            }
            catch (Exception statusError)
            {
                TryWriteStartupDiagnostic(journalDirectory, "service-status-reporting",
                    statusError);
            }
        }
    }

    private static async Task CancelAndObserveWorkerConnectionWaitAsync(
        Task<WindowsWorkerCommandPipeConnection> connectionTask,
        CancellationTokenSource cancellation)
    {
        cancellation.Cancel();
        try
        {
            (await connectionTask.ConfigureAwait(false)).Dispose();
        }
        catch (OperationCanceledException)
        {
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WINDOWS_WORKER_COMMAND_CONNECT_CLEANUP={error.GetType().Name}:{error.Message}");
        }
    }

    private const string WorkerTokenAccessProbeEventName =
        @"Global\MysticOSSupervisor.WorkerTokenAccessProbe.20261228";

    private static bool workerTokenAccessProbeSignalAccessDenied;

    private static bool TryConsumeWorkerTokenAccessProbeSignal()
    {
        try
        {
            using var signal = EventWaitHandle.OpenExisting(WorkerTokenAccessProbeEventName);
            return true;
        }
        catch (WaitHandleCannotBeOpenedException)
        {
            return false;
        }
        catch (UnauthorizedAccessException)
        {
            // Signal existence is sufficient; do not broaden the event DACL.
            workerTokenAccessProbeSignalAccessDenied = true;
            return true;
        }
    }

    private const string User32DaclDiagnosticProbeEventName =
        @"Global\MysticOSSupervisor.User32DiagnosticProbe.20261231";

    private static bool user32DaclDiagnosticSignalAccessDenied;

    private static bool TryConsumeUser32DaclDiagnosticProbeSignal()
    {
        try
        {
            using var signal = EventWaitHandle.OpenExisting(User32DaclDiagnosticProbeEventName);
            return true;
        }
        catch (WaitHandleCannotBeOpenedException)
        {
            return false;
        }
        catch (UnauthorizedAccessException)
        {
            user32DaclDiagnosticSignalAccessDenied = true;
            return true;
        }
    }

    private const string WorkerUser32InitDiagnosticProbeEventName =
        @"Global\MysticOSSupervisor.User32InitDiagnosticProbe.20261231";

    private static bool workerUser32InitDiagnosticSignalAccessDenied;

    private static bool TryConsumeWorkerUser32InitDiagnosticProbeSignal()
    {
        try
        {
            using var signal = EventWaitHandle.OpenExisting(WorkerUser32InitDiagnosticProbeEventName);
            return true;
        }
        catch (WaitHandleCannotBeOpenedException)
        {
            return false;
        }
        catch (UnauthorizedAccessException)
        {
            // Signal existence is sufficient; do not broaden the event DACL.
            workerUser32InitDiagnosticSignalAccessDenied = true;
            return true;
        }
    }

    private const string WorkerNodeStartupProbeEventName =
        @"Global\MysticOSSupervisor.NodeStartupProbe.20261228";

    private static bool workerNodeStartupProbeSignalAccessDenied;

    private static bool TryConsumeWorkerNodeStartupProbeSignal()
    {
        try
        {
            using var signal = EventWaitHandle.OpenExisting(WorkerNodeStartupProbeEventName);
            return true;
        }
        catch (WaitHandleCannotBeOpenedException)
        {
            return false;
        }
        catch (UnauthorizedAccessException)
        {
            // Signal existence is sufficient; do not broaden the event DACL.
            workerNodeStartupProbeSignalAccessDenied = true;
            return true;
        }
    }

    private static int RunWorkerNodeStartupProbe(string journalDirectory)
    {
        try
        {
            Console.WriteLine("WORKER_NODE_PROBE_SCOPE=NODE_VERSION_ONLY");

            var deploymentManifest = WindowsDeploymentTrustLoader.LoadAndVerify();
            Console.WriteLine("WINDOWS_DEPLOYMENT_TRUST=PASS");

            var tokenPreflight = WindowsWorkerLaunchPreflight.InspectCurrentProcessToken();
            if (!tokenPreflight.IsAllowed)
                throw new UnauthorizedAccessException(tokenPreflight.ErrorCode);

            using var workerToken =
                WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken(emitDiagnostics: true);
            Console.WriteLine("WORKER_RESTRICTED_PRIMARY_TOKEN=PASS");

            EnsureExistingPrivateDirectory(journalDirectory);
            var journalPath = Path.Combine(journalDirectory, "incarnations.jsonl");
            using var registry = new WindowsProcessIncarnationRegistry(journalPath);
            using var session = new WindowsJobSession(registry);
            if (!session.VerifyContainmentPolicy())
                throw new InvalidOperationException("The Node probe Job Object policy is not compliant.");

            using var environmentBlock = WindowsWorkerEnvironmentBlock.Create();
            Console.WriteLine($"NODE_PROBE_EXECUTABLE={deploymentManifest.NodeExecutablePath}");
            Console.WriteLine($"NODE_PROBE_WORKING_DIRECTORY={deploymentManifest.WorkingDirectory}");
            Console.WriteLine("NODE_PROBE_ARGUMENTS=--version");

            var process = session.LaunchSuspendedThenResume(
                deploymentManifest.NodeExecutablePath,
                "--version",
                deploymentManifest.WorkingDirectory,
                workerToken,
                environmentBlock);
            Console.WriteLine($"NODE_PROBE_PROCESS_ADMITTED=PASS:{process.ProcessId}");

            if (!session.WaitForProcessExit(process, TimeSpan.FromSeconds(20)))
            {
                var timeoutFence = session.TerminateAndObserve(TimeSpan.FromSeconds(10));
                Console.Error.WriteLine($"NODE_PROBE_PROCESS_TIMEOUT=PID:{process.ProcessId}");
                Console.WriteLine($"NODE_PROBE_JOB_FENCE=PASS:{timeoutFence.Processes.Count}");
                return 2;
            }

            var exitCode = session.WaitForProcessExitAndGetExitCode(process);
            Console.WriteLine($"NODE_PROBE_PROCESS_EXIT_CODE=0x{exitCode:X8}");

            var fence = session.TerminateAndObserve(TimeSpan.FromSeconds(10));
            Console.WriteLine($"NODE_PROBE_JOB_FENCE=PASS:{fence.Processes.Count}");

            if (exitCode != 0)
                throw new InvalidOperationException($"NODE_RESTRICTED_TOKEN_STARTUP_EXIT:0x{exitCode:X8}");

            Console.WriteLine("NODE_RESTRICTED_TOKEN_STARTUP=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"NODE_RESTRICTED_TOKEN_STARTUP=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
    }

    private const string WorkerTokenAcquisitionProbeEventName =
        @"Global\MysticOSSupervisor.WorkerTokenAcquisitionProbe.20261227";

    private static bool workerTokenProbeSignalAccessDenied;

    private static bool TryConsumeWorkerTokenAcquisitionProbeSignal()
    {
        try
        {
            using var signal = EventWaitHandle.OpenExisting(WorkerTokenAcquisitionProbeEventName);
            return true;
        }
        catch (WaitHandleCannotBeOpenedException)
        {
            return false;
        }
        catch (UnauthorizedAccessException)
        {
            // The event's existence is the one-shot signal; no event DACL change is needed.
            workerTokenProbeSignalAccessDenied = true;
            return true;
        }
    }

    internal static WindowsSupervisorControlClient? ControlClient { get; private set; }

    private static void EnsureStartupNotStopped(WaitHandle stopSignal)
    {
        ArgumentNullException.ThrowIfNull(stopSignal);
        if (stopSignal.WaitOne(0))
            throw new OperationCanceledException("WINDOWS_SUPERVISOR_STARTUP_STOP_REQUESTED");
    }

    internal static int RunStartupStopSmoke()
    {
        using var running = new ManualResetEvent(false);
        EnsureStartupNotStopped(running);
        using var stopped = new ManualResetEvent(true);
        try
        {
            EnsureStartupNotStopped(stopped);
        }
        catch (OperationCanceledException error) when (
            StringComparer.Ordinal.Equals(
                error.Message, "WINDOWS_SUPERVISOR_STARTUP_STOP_REQUESTED"))
        {
            Console.WriteLine("WINDOWS_SUPERVISOR_STARTUP_STOP_GUARD=PASS");
            return 0;
        }

        throw new InvalidOperationException("WINDOWS_SUPERVISOR_STARTUP_STOP_GUARD_FAILED");
    }

    private static string QuoteArgument(string value)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(value);
        return "\"" + value.Replace("\"", "\\\"", StringComparison.Ordinal) + "\"";
    }

    private static void TryWriteStartupDiagnostic(string directory, string stage, Exception error)
    {
        try
        {
            if (!Directory.Exists(directory))
                return;

            var path = Path.Combine(directory, "startup-diagnostics.log");
            var entry = $"[{DateTimeOffset.UtcNow:O}] stage={stage}{Environment.NewLine}" +
                $"{error}{Environment.NewLine}---{Environment.NewLine}";
            File.AppendAllText(path, entry, new System.Text.UTF8Encoding(false));
        }
        catch
        {
            // Diagnostic logging must never change service failure handling.
        }
    }

    private static uint Handler(uint control, uint eventType, IntPtr eventData, IntPtr context)
    {
        switch (control)
        {
            case ServiceControlStop:
            case ServiceControlShutdown:
                StopRequested.Set();
                return 0;
            case ServiceControlInterrogate:
                if (statusHandle != IntPtr.Zero)
                    Native.SetServiceStatus(statusHandle, ref status);
                return 0;
            default:
                return 120;
        }
    }

    private static void SetStatus(uint state, uint acceptedControls, uint waitHint, uint win32ExitCode)
    {
        status = new ServiceStatus
        {
            ServiceType = ServiceWin32OwnProcess,
            CurrentState = state,
            ControlsAccepted = acceptedControls,
            Win32ExitCode = win32ExitCode,
            ServiceSpecificExitCode = 0,
            CheckPoint = state is ServiceStartPending or ServiceStopPending ? status.CheckPoint + 1 : 0,
            WaitHint = waitHint
        };
        if (statusHandle != IntPtr.Zero && !Native.SetServiceStatus(statusHandle, ref status))
            throw new Win32Exception(Marshal.GetLastWin32Error());
    }

    private static void EnsureExistingPrivateDirectory(string path)
    {
        if (!Directory.Exists(path))
            throw new DirectoryNotFoundException("The supervisor journal directory must be provisioned before service installation.");

        var info = new DirectoryInfo(path);
        if ((info.Attributes & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("The supervisor journal directory must not be a reparse point.");
    }

    [UnmanagedFunctionPointer(CallingConvention.Winapi)]
    private delegate void ServiceMainCallback(uint argumentCount, IntPtr arguments);

    [UnmanagedFunctionPointer(CallingConvention.Winapi)]
    private delegate uint HandlerExCallback(uint control, uint eventType, IntPtr eventData, IntPtr context);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct ServiceTableEntry
    {
        [MarshalAs(UnmanagedType.LPWStr)]
        public string? ServiceName;
        [MarshalAs(UnmanagedType.FunctionPtr)]
        public ServiceMainCallback? ServiceProc;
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
        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool StartServiceCtrlDispatcherW([In] ServiceTableEntry[] serviceTable);

        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern IntPtr RegisterServiceCtrlHandlerExW(
            string serviceName, HandlerExCallback handler, IntPtr context);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool SetServiceStatus(IntPtr serviceStatusHandle, ref ServiceStatus serviceStatus);
    }
}