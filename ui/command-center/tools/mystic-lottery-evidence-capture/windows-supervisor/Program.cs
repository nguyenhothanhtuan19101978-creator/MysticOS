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

try
{
    using var session = new WindowsJobSession();
    var systemDirectory = Environment.GetFolderPath(Environment.SpecialFolder.System);
    var worker = session.LaunchSuspendedThenResume(
        Path.Combine(systemDirectory, "cmd.exe"), "/c exit 0", systemDirectory);
    session.CloseLaunchGate();
    var observation = session.TerminateAndObserve(TimeSpan.FromSeconds(15));
    if (observation.Processes.Count != 1 ||
        observation.Processes[0].ProcessId != worker.ProcessId ||
        observation.Processes[0].CreationFileTime != worker.CreationFileTime)
        throw new InvalidOperationException("Retained process incarnation did not reconcile.");

    Console.WriteLine("WINDOWS_JOB_OBJECT_ASSIGNMENT=PASS");
    Console.WriteLine("WINDOWS_SUSPENDED_LAUNCH=PASS");
    Console.WriteLine("WINDOWS_LAUNCH_GATE_CLOSE=PASS");
    Console.WriteLine("WINDOWS_JOB_TERMINATION_OBSERVED=PASS");
    Console.WriteLine("WINDOWS_PROCESS_HANDLE_IDENTITY=PASS");
    return 0;
}
catch (Exception error)
{
    Console.Error.WriteLine($"WINDOWS_JOB_SMOKE=FAIL:{error.GetType().Name}:{error.Message}");
    return 1;
}
