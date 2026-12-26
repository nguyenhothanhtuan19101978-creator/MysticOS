using System.IO.Pipes;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// Dedicated duplex command channel between the Supervisor and its one admitted worker.
/// The caller creates this server before launch and retains the returned connected stream.
/// </summary>
internal sealed class WindowsWorkerCommandPipeServer : IDisposable
{
    private static readonly Regex PipeNamePattern = new(
        "^MysticOS\\.LotteryEvidenceCapture\\.WorkerCommand\\.v1\\.[A-Za-z0-9-]{16,64}$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    private readonly string pipeName;
    private readonly SecurityIdentifier workerSid;
    private NamedPipeServerStream? server;

    internal WindowsWorkerCommandPipeServer(string pipeName)
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The worker command pipe requires Windows.");
        ArgumentException.ThrowIfNullOrWhiteSpace(pipeName);
        if (!PipeNamePattern.IsMatch(pipeName))
            throw new ArgumentException("WORKER_COMMAND_PIPE_NAME_INVALID", nameof(pipeName));

        this.pipeName = pipeName;
        workerSid = WindowsWorkerTokenProvider.ResolveWorkerSidForPublication();
        server = CreateServer();
    }

    internal static string CreatePipeName() =>
        "MysticOS.LotteryEvidenceCapture.WorkerCommand.v1." + Guid.NewGuid().ToString("N");

    internal static string CreateClientPipePath(string pipeName)
    {
        if (!PipeNamePattern.IsMatch(pipeName ?? string.Empty))
            throw new ArgumentException("WORKER_COMMAND_PIPE_NAME_INVALID", nameof(pipeName));
        return @"\\.\pipe\\" + pipeName;
    }

    internal async Task<NamedPipeServerStream> WaitForWorkerConnectionAsync(
        AdmittedProcess worker,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(worker);
        var current = Interlocked.Exchange(ref server, null)
            ?? throw new ObjectDisposedException(nameof(WindowsWorkerCommandPipeServer));
        try
        {
            await current.WaitForConnectionAsync(cancellationToken).ConfigureAwait(false);
            if (!AuthenticateClient(current, worker))
                throw new UnauthorizedAccessException("WORKER_COMMAND_PIPE_CLIENT_REJECTED");
            return current;
        }
        catch
        {
            current.Dispose();
            throw;
        }
    }

    private NamedPipeServerStream CreateServer()
    {
        var security = new PipeSecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new PipeAccessRule(
            new SecurityIdentifier(WellKnownSidType.LocalSystemSid, null),
            PipeAccessRights.FullControl,
            AccessControlType.Allow));
        security.AddAccessRule(new PipeAccessRule(
            workerSid,
            PipeAccessRights.ReadWrite,
            AccessControlType.Allow));

        return NamedPipeServerStreamAcl.Create(
            pipeName,
            PipeDirection.InOut,
            maxNumberOfServerInstances: 1,
            PipeTransmissionMode.Byte,
            PipeOptions.Asynchronous,
            64 * 1024,
            64 * 1024,
            security,
            HandleInheritability.None);
    }

    private bool AuthenticateClient(NamedPipeServerStream pipe, AdmittedProcess worker)
    {
        if (!Native.GetNamedPipeClientProcessId(pipe.SafePipeHandle, out var clientProcessId) ||
            clientProcessId != worker.ProcessId)
            return false;

        if (Native.WaitForSingleObject(worker.Handle, 0) != 0x00000102 ||
            !Native.GetProcessTimes(worker.Handle, out var creation, out _, out _, out _) ||
            creation.Value != worker.CreationFileTime)
            return false;

        WindowsWorkerTokenProvider.VerifyProcessToken(worker.Handle);
        string? impersonatedUserSid = null;
        pipe.RunAsClient(() =>
        {
            using var identity = WindowsIdentity.GetCurrent();
            impersonatedUserSid = identity.User?.Value;
        });
        return StringComparer.Ordinal.Equals(impersonatedUserSid, workerSid.Value);
    }

    public void Dispose() => Interlocked.Exchange(ref server, null)?.Dispose();

    private static class Native
    {
        [System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
        [return: System.Runtime.InteropServices.MarshalAs(System.Runtime.InteropServices.UnmanagedType.Bool)]
        internal static extern bool GetNamedPipeClientProcessId(
            Microsoft.Win32.SafeHandles.SafePipeHandle pipe, out uint clientProcessId);

        [System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
        internal static extern uint WaitForSingleObject(
            Microsoft.Win32.SafeHandles.SafeWaitHandle handle, uint milliseconds);

        [System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
        [return: System.Runtime.InteropServices.MarshalAs(System.Runtime.InteropServices.UnmanagedType.Bool)]
        internal static extern bool GetProcessTimes(
            Microsoft.Win32.SafeHandles.SafeWaitHandle process,
            out long creationTime, out long exitTime, out long kernelTime, out long userTime);
    }
}
