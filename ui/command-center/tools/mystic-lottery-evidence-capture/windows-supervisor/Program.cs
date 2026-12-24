using MysticOS.WindowsSupervisor;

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
        var systemDirectory = Environment.GetFolderPath(Environment.SpecialFolder.System);
        var worker = session.LaunchSuspendedThenResume(
            Path.Combine(systemDirectory, "cmd.exe"), "/c exit 0", systemDirectory);
        session.CloseLaunchGate();
        var observation = session.TerminateAndObserve(TimeSpan.FromSeconds(15));
        if (observation.Processes.Count != 1 ||
            observation.Processes[0].ProcessId != worker.ProcessId ||
            observation.Processes[0].CreationFileTime != worker.CreationFileTime ||
            observation.JobSessionId != session.SessionId)
            throw new InvalidOperationException("Retained process incarnation did not reconcile.");

        Console.WriteLine("WINDOWS_JOB_OBJECT_ASSIGNMENT=PASS");
        Console.WriteLine("WINDOWS_SUSPENDED_LAUNCH=PASS");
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
    try { if (File.Exists(journalPath)) File.Delete(journalPath); }
    catch { /* A leftover smoke journal is harmless and remains outside protected storage. */ }
}
