using System.Diagnostics;
using System.Text.Json;
using MysticOS.WindowsSupervisor;

if (args.Length == 1 && args[0] == "--service")
    return WindowsSupervisorServiceHost.Run();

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
var probePath = Path.Combine(Path.GetTempPath(), $"mysticos-job-probe-{Guid.NewGuid():N}.json");
var childProbePath = probePath + ".child";
var hostId = string.Empty;
var bootSessionId = string.Empty;
var supervisorInstanceId = Guid.Empty;

try
{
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
    try { if (File.Exists(probePath)) File.Delete(probePath); } catch { }
    try { if (File.Exists(childProbePath)) File.Delete(childProbePath); } catch { }
}
