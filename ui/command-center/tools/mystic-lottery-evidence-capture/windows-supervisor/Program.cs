using System.Diagnostics;
using System.Text.Json;
using MysticOS.WindowsSupervisor;

if (args.Length == 1 && args[0] == "--service")
    return WindowsSupervisorServiceHost.Run();

if (args.Length == 1 && args[0] == "--p1a2-signing-broker-service")
    return WindowsP1A2SigningBrokerServiceHost.Run();

if (args.Length == 2 && args[0] == "--windows-userobject-stage1-suspended-only")
    return WindowsUserObjectStage1Diagnostic.Run(args[1]);

if (args.Length == 4 && args[0] == "--windows-userobject-stage2-user32-probe")
    return WindowsUserObjectStage2Diagnostic.Run(args[1], args[2], args[3]);

if (args.Length == 1 && args[0] == "--windows-deployment-trust-verify")
{
    try
    {
        _ = WindowsDeploymentTrustLoader.LoadAndVerify();
        Console.WriteLine("WINDOWS_DEPLOYMENT_TRUST_SIGNATURE=PASS");
        Console.WriteLine("WINDOWS_DEPLOYMENT_ARTIFACT_HASHES=PASS");
        Console.WriteLine("WINDOWS_DEPLOYMENT_TRUST_VERIFY_ONLY=PASS");
        return 0;
    }
    catch (Exception error)
    {
        Console.Error.WriteLine($"WINDOWS_DEPLOYMENT_TRUST_VERIFY_ONLY=FAIL:{error.GetType().Name}:{error.Message}");
        return 1;
    }
}

if (args.Length == 3 && args[0] == "--job-crash-owner-probe")
{
    var registry = new WindowsProcessIncarnationRegistry(args[1]);
    var session = new WindowsJobSession(registry);
    var systemDirectory = Environment.GetFolderPath(Environment.SpecialFolder.System);
    var commandInterpreter = Path.Combine(systemDirectory, "cmd.exe");
    var worker = session.LaunchSuspendedThenResume(
        commandInterpreter, "/c timeout /t 30 /nobreak > nul", systemDirectory);
    File.WriteAllText(args[2], JsonSerializer.Serialize(new
    {
        processId = worker.ProcessId,
        creationFileTime = worker.CreationFileTime,
        jobSessionId = session.SessionId
    }));
    Environment.Exit(0); // Simulate abrupt supervisor termination; KILL_ON_JOB_CLOSE owns cleanup.
    return 0;
}

if (args.Length == 2 && args[0] == "--job-child-probe")
{
    var inJob = WindowsJobSession.IsCurrentProcessInJob();
    File.WriteAllText(args[1], JsonSerializer.Serialize(new
    {
        processId = Environment.ProcessId,
        isInJob = inJob
    }));
    return inJob ? 0 : 4;
}

if (args.Length == 2 && args[0] == "--job-descendant-probe")
{
    var parentInJob = WindowsJobSession.IsCurrentProcessInJob();
    var breakawayDenied = WindowsJobSession.VerifyBreakawayIsDenied();
    var descendantProbePath = System.Text.Encoding.UTF8.GetString(Convert.FromBase64String(args[1]));
    var childMarker = descendantProbePath + ".child";
    var executable = Environment.ProcessPath
        ?? throw new InvalidOperationException("Supervisor apphost path is unavailable.");
    var start = new ProcessStartInfo(executable)
    {
        UseShellExecute = false
    };
    start.ArgumentList.Add("--job-child-probe");
    start.ArgumentList.Add(childMarker);

    using var child = Process.Start(start)
        ?? throw new InvalidOperationException("Could not launch the Job Object child probe.");
    if (!child.WaitForExit(10_000))
        throw new TimeoutException("The Job Object child probe did not exit.");
    if (child.ExitCode != 0 || !File.Exists(childMarker))
        throw new InvalidOperationException("The Job Object child probe did not report success.");

    using var childResult = JsonDocument.Parse(File.ReadAllText(childMarker));
    var childPid = childResult.RootElement.GetProperty("processId").GetInt32();
    var childInJob = childResult.RootElement.GetProperty("isInJob").GetBoolean();
    File.WriteAllText(descendantProbePath, JsonSerializer.Serialize(new
    {
        parentProcessId = Environment.ProcessId,
        parentInJob,
        breakawayDenied,
        childProcessId = childPid,
        childInJob
    }));
    return parentInJob && breakawayDenied && childInJob ? 0 : 5;
}

if (args.Length == 1 && args[0] == "--windows-worker-lsa-api-smoke")
    return WindowsWorkerTokenProvider.RunLsaApiSurfaceSmoke();

if (args.Length == 1 && args[0] == "--windows-worker-lsa-secret-interop-probe")
    return WindowsWorkerTokenProvider.RunCredentialSecretInteropProbe();

if (args.Length == 1 && args[0] == "--windows-worker-credential-bootstrap-dpapi")
    return WindowsWorkerCredentialStore.BootstrapDpapiFromInteractivePrompt();

if (args.Length == 1 && args[0] == "--windows-worker-credential-migrate-lsa-to-dpapi")
    return WindowsWorkerCredentialStore.MigrateExistingLsaSecretToDpapi();

if (args.Length == 1 && args[0] == "--windows-worker-token-policy-smoke")
    return WindowsWorkerTokenProvider.RunWorkerTokenPolicySmoke();

if (args.Length == 1 && args[0] == "--windows-worker-user32-dacl-probe")
    return WindowsWorkerTokenProvider.RunUser32DaclDiagnosticProbe();

if (args.Length == 1 && args[0] == "--windows-worker-environment-smoke")
    return WindowsWorkerEnvironmentBlock.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-user32-stage2-environment-smoke")
    return WindowsWorkerEnvironmentBlock.RunUser32Stage2DiagnosticSmoke();

if (args.Length == 1 && args[0] == "--windows-user32-stage2-output-capture-child-smoke")
    return WindowsDiagnosticOutputCapture.RunChildSmoke();

if (args.Length == 1 && args[0] == "--windows-user32-stage2-output-capture-smoke")
    return WindowsDiagnosticOutputCapture.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-worker-command-initial-frame-smoke")
    return WindowsWorkerCommandPipeServer.RunInitialFrameSmoke();

if (args.Length == 1 && args[0] == "--windows-worker-preflight-smoke")
    return WindowsWorkerLaunchPreflight.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-ed25519-smoke")
    return WindowsEd25519SignatureVerifier.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-p1a2-signing-broker-protocol-smoke")
    return WindowsP1A2SigningBrokerProtocol.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-production-config-object-root-smoke")
    return WindowsProductionConfig.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-deployment-manifest-smoke")
    return WindowsDeploymentManifest.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-trust-acl-smoke")
    return WindowsTrustAclPolicy.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-supervisor-control-pipe-smoke")
    return WindowsSupervisorControlPipeServer.RunSecurityDescriptorSmoke();

if (args.Length == 1 && args[0] == "--windows-supervisor-control-protocol-smoke")
    return WindowsSupervisorControlPipeProtocol.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-supervisor-control-client-smoke")
    return WindowsSupervisorControlClient.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-supervisor-startup-stop-smoke")
    return WindowsSupervisorServiceHost.RunStartupStopSmoke();

if (args.Length == 1 && args[0] == "--windows-object-publication-smoke")
    return WindowsObjectPublicationPublisher.RunSmoke();

if (args.Length == 1 && args[0] == "--windows-job-launch-cleanup-retention-smoke")
    return WindowsJobSession.RunUnresolvedLaunchCleanupRetentionSmoke();

if (args.Length != 1 || args[0] != "--windows-job-smoke")
{
    Console.Error.WriteLine("Usage: MysticOS.WindowsSupervisor.exe --windows-job-smoke");
    return 2;
}
if (!OperatingSystem.IsWindows())
{
    Console.Error.WriteLine("WINDOWS_JOB_SMOKE=UNSUPPORTED_PLATFORM");
    return 3;
}

var journalPath = Path.Combine(Path.GetTempPath(), $"mysticos-incarnation-{Guid.NewGuid():N}.jsonl");
var exitCodeJournalPath = Path.Combine(Path.GetTempPath(), $"mysticos-exit-code-{Guid.NewGuid():N}.jsonl");
var probePath = Path.Combine(Path.GetTempPath(), $"mysticos-job-probe-{Guid.NewGuid():N}.json");
var childProbePath = probePath + ".child";
var crashJournalPath = Path.Combine(Path.GetTempPath(), $"mysticos-crash-recovery-{Guid.NewGuid():N}.jsonl");
var crashMarkerPath = crashJournalPath + ".owner.json";
var hostId = string.Empty;
var bootSessionId = string.Empty;
var supervisorInstanceId = Guid.Empty;

try
{
    using (var exitCodeRegistry = new WindowsProcessIncarnationRegistry(exitCodeJournalPath))
    {
        using var exitCodeSession = new WindowsJobSession(exitCodeRegistry);
        if (!exitCodeSession.VerifyContainmentPolicy())
            throw new InvalidOperationException("The exit-code probe Job Object policy is not compliant.");

        var systemDirectory = Environment.GetFolderPath(Environment.SpecialFolder.System);
        var commandInterpreter = Path.Combine(systemDirectory, "cmd.exe");
        var exitCodeProbe = exitCodeSession.LaunchSuspendedThenResume(
            commandInterpreter, "/c exit 37", systemDirectory);
        var observedExitCode = exitCodeSession.WaitForProcessExitAndGetExitCode(exitCodeProbe);
        if (observedExitCode != 37)
            throw new InvalidOperationException("The admitted process exit code was not observed exactly.");
        Console.WriteLine("WINDOWS_JOB_PROCESS_EXIT_CODE_OBSERVATION=PASS");
    }

    using (var registry = new WindowsProcessIncarnationRegistry(journalPath))
    {
        hostId = registry.HostId;
        bootSessionId = registry.BootSessionId;
        supervisorInstanceId = registry.SupervisorInstanceId;

        using var session = new WindowsJobSession(registry);
        if (!session.VerifyContainmentPolicy())
            throw new InvalidOperationException("The Job Object breakaway/kill-on-close policy is not as required.");

        var executable = Environment.ProcessPath
            ?? throw new InvalidOperationException("Supervisor apphost path is unavailable.");
        var probeToken = Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(probePath));
        var worker = session.LaunchSuspendedThenResume(
            executable, $"--job-descendant-probe {probeToken}");
        if (!session.WaitForProcessExit(worker, TimeSpan.FromSeconds(15)))
            throw new TimeoutException("The admitted Job Object probe did not exit.");
        if (!File.Exists(probePath))
            throw new InvalidOperationException("The Job Object descendant probe did not produce evidence.");

        using var probe = JsonDocument.Parse(File.ReadAllText(probePath));
        var probeRoot = probe.RootElement;
        if (!probeRoot.GetProperty("parentInJob").GetBoolean() ||
            !probeRoot.GetProperty("breakawayDenied").GetBoolean() ||
            !probeRoot.GetProperty("childInJob").GetBoolean() ||
            probeRoot.GetProperty("parentProcessId").GetInt32() != worker.ProcessId ||
            probeRoot.GetProperty("childProcessId").GetInt32() < 1)
            throw new InvalidOperationException("Job Object child inheritance or no-breakaway probe failed.");

        session.CloseLaunchGate();
        var observation = session.TerminateAndObserve(TimeSpan.FromSeconds(15));
        if (observation.Processes.Count != 1 ||
            observation.Processes[0].ProcessId != worker.ProcessId ||
            observation.Processes[0].CreationFileTime != worker.CreationFileTime ||
            observation.JobSessionId != session.SessionId)
            throw new InvalidOperationException("Retained process incarnation did not reconcile.");

        Console.WriteLine("WINDOWS_JOB_OBJECT_ASSIGNMENT=PASS");
        Console.WriteLine("WINDOWS_SUSPENDED_LAUNCH=PASS");
        Console.WriteLine("WINDOWS_JOB_NO_BREAKAWAY_POLICY=PASS");
        Console.WriteLine("WINDOWS_JOB_CHILD_INHERITANCE=PASS");
        Console.WriteLine("WINDOWS_LAUNCH_GATE_CLOSE=PASS");
        Console.WriteLine("WINDOWS_JOB_TERMINATION_OBSERVED=PASS");
        Console.WriteLine("WINDOWS_PROCESS_HANDLE_IDENTITY=PASS");
    }

    using (var reopened = new WindowsProcessIncarnationRegistry(journalPath))
    {
        var snapshot = reopened.ReadSnapshot();
        if (!StringComparer.Ordinal.Equals(snapshot.HostId, hostId) ||
            !StringComparer.Ordinal.Equals(snapshot.BootSessionId, bootSessionId) ||
            snapshot.SupervisorInstanceId == supervisorInstanceId ||
            snapshot.LastLaunchGeneration != 1 ||
            snapshot.AdmittedProcessCount != 1 ||
            snapshot.FenceObservationCount != 1 ||
            !snapshot.EventKinds.Contains("process-admitted") ||
            !snapshot.EventKinds.Contains("job-fenced"))
            throw new InvalidOperationException("Incarnation journal persistence/reopen verification failed.");
    }

    Console.WriteLine("WINDOWS_INCARNATION_REGISTRY_DURABILITY=PASS");

    var ownerExecutable = Environment.ProcessPath
        ?? throw new InvalidOperationException("Supervisor apphost path is unavailable.");
    var ownerStart = new ProcessStartInfo(ownerExecutable)
    {
        UseShellExecute = false
    };
    ownerStart.ArgumentList.Add("--job-crash-owner-probe");
    ownerStart.ArgumentList.Add(crashJournalPath);
    ownerStart.ArgumentList.Add(crashMarkerPath);
    using (var owner = Process.Start(ownerStart)
        ?? throw new InvalidOperationException("Could not start the crash-recovery owner probe."))
    {
        if (!owner.WaitForExit(15_000))
            throw new TimeoutException("The crash-recovery owner probe did not exit.");
        if (owner.ExitCode != 0 || !File.Exists(crashMarkerPath))
            throw new InvalidOperationException("The crash-recovery owner probe did not produce evidence.");
    }

    using (var crashMarker = JsonDocument.Parse(File.ReadAllText(crashMarkerPath)))
    {
        var marker = crashMarker.RootElement;
        var workerProcessId = marker.GetProperty("processId").GetUInt32();
        var workerCreationFileTime = marker.GetProperty("creationFileTime").GetInt64();
        var abandonedSessionId = marker.GetProperty("jobSessionId").GetGuid();

        using var crashRegistry = new WindowsProcessIncarnationRegistry(crashJournalPath);
        var recovered = WindowsJobSession.RecoverUnfencedSessions(
            crashRegistry, TimeSpan.FromSeconds(15));
        if (recovered.Count != 1 || recovered[0].JobSessionId != abandonedSessionId)
            throw new InvalidOperationException("The abandoned Job Object session was not recovered exactly once.");
        if (recovered[0].Disposition is not ("object-absent-after-owner-exit-processes-verified" or
            "terminated-and-signaled"))
            throw new InvalidOperationException("Crash recovery did not produce a recognized Job Object closure result.");
        if (crashRegistry.ReadUnfencedJobSessions().Count != 0)
            throw new InvalidOperationException("A recovered Job Object session remains unresolved in the journal.");
        if (!WindowsJobSession.WaitForProcessIncarnationExit(
                workerProcessId, workerCreationFileTime, TimeSpan.FromSeconds(15)))
            throw new TimeoutException("The worker from the crashed supervisor incarnation is still running.");

        var crashSnapshot = crashRegistry.ReadSnapshot();
        if (!crashSnapshot.EventKinds.Contains("job-session-crash-recovered"))
            throw new InvalidOperationException("Crash recovery was not persisted in the incarnation journal.");
    }

    Console.WriteLine("WINDOWS_JOB_CRASH_RECOVERY=PASS");
    return 0;
}
catch (Exception error)
{
    Console.Error.WriteLine($"WINDOWS_JOB_SMOKE=FAIL:{error.GetType().Name}:{error.Message}");
    return 1;
}
finally
{
    try { if (File.Exists(journalPath)) File.Delete(journalPath); } catch { }
    try { if (File.Exists(exitCodeJournalPath)) File.Delete(exitCodeJournalPath); } catch { }
    try { if (File.Exists(probePath)) File.Delete(probePath); } catch { }
    try { if (File.Exists(childProbePath)) File.Delete(childProbePath); } catch { }
    try { if (File.Exists(crashJournalPath)) File.Delete(crashJournalPath); } catch { }
    try { if (File.Exists(crashMarkerPath)) File.Delete(crashMarkerPath); } catch { }
}
