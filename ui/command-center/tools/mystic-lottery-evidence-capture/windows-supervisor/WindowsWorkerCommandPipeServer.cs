using System.IO.Pipes;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Text;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// Dedicated duplex command channel between the Supervisor and its one admitted worker.
/// The caller creates this server before launch and retains the returned connected stream.
/// </summary>
internal sealed record WindowsWorkerCommandPipeConnection(
    NamedPipeServerStream Pipe,
    byte[] InitialReadyFrame) : IDisposable
{
    public void Dispose() => Pipe.Dispose();
}

internal sealed class WindowsWorkerCommandPipeServer : IDisposable
{
    private const int MaximumInitialReadyFrameBytes =
        WindowsSupervisorControlPipeProtocol.MaximumFrameBytes;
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
        return @"\\.\pipe\" + pipeName;
    }

    internal async Task<WindowsWorkerCommandPipeConnection> WaitForWorkerConnectionAsync(
        AdmittedProcess worker,
        CancellationToken cancellationToken,
        Action<string>? phaseChanged = null)
    {
        ArgumentNullException.ThrowIfNull(worker);
        var current = Interlocked.Exchange(ref server, null)
            ?? throw new ObjectDisposedException(nameof(WindowsWorkerCommandPipeServer));
        try
        {
            phaseChanged?.Invoke("worker-command-pipe-wait");
            await current.WaitForConnectionAsync(cancellationToken).ConfigureAwait(false);

            phaseChanged?.Invoke("worker-command-client-process-validation");
            if (!IsExpectedProcess(current, worker))
                throw new UnauthorizedAccessException("WORKER_COMMAND_PIPE_PROCESS_REJECTED");

            // ImpersonateNamedPipeClient represents the last message read from the pipe.
            // Read the bounded initial READY frame before authenticating the client token.
            phaseChanged?.Invoke("worker-command-ready-frame-read");
            var initialReadyFrame = await ReadInitialReadyFrameAsync(
                current, cancellationToken).ConfigureAwait(false);

            phaseChanged?.Invoke("worker-command-client-token-authentication");
            if (!AuthenticateClient(current, worker))
                throw new UnauthorizedAccessException("WORKER_COMMAND_PIPE_CLIENT_REJECTED");

            phaseChanged?.Invoke("worker-command-authenticated-connect");
            return new WindowsWorkerCommandPipeConnection(current, initialReadyFrame);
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
        if (!IsExpectedProcess(pipe, worker))
            return false;

        string? impersonatedUserSid = null;
        pipe.RunAsClient(() =>
        {
            using var identity = WindowsIdentity.GetCurrent();
            impersonatedUserSid = identity.User?.Value;
        });
        return StringComparer.Ordinal.Equals(impersonatedUserSid, workerSid.Value);
    }

    private static bool IsExpectedProcess(NamedPipeServerStream pipe, AdmittedProcess worker)
    {
        return Native.GetNamedPipeClientProcessId(pipe.SafePipeHandle, out var clientProcessId) &&
            clientProcessId == worker.ProcessId &&
            MysticOS.WindowsSupervisor.Native.WaitForSingleObject(worker.Handle, 0) == 0x00000102 &&
            MysticOS.WindowsSupervisor.Native.GetProcessTimes(
                worker.Handle, out var creation, out _, out _, out _) &&
            creation.Value == worker.CreationFileTime;
    }

    internal static async Task<byte[]> ReadInitialReadyFrameAsync(
        Stream stream, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(stream);
        using var frame = new MemoryStream();
        var buffer = new byte[8192];
        while (true)
        {
            var read = await stream.ReadAsync(buffer.AsMemory(), cancellationToken).ConfigureAwait(false);
            if (read == 0)
                throw new EndOfStreamException("WORKER_COMMAND_INITIAL_READY_FRAME_TRUNCATED");

            var newline = Array.IndexOf(buffer, (byte)10, 0, read);
            var take = newline >= 0 ? newline : read;
            if (frame.Length + take > MaximumInitialReadyFrameBytes)
                throw new InvalidDataException("WORKER_COMMAND_INITIAL_READY_FRAME_TOO_LARGE");
            frame.Write(buffer, 0, take);

            if (newline < 0)
                continue;
            if (newline + 1 != read)
                throw new InvalidDataException("WORKER_COMMAND_INITIAL_READY_FRAME_TRAILING_DATA");

            if (frame.Length > 0 && frame.GetBuffer()[checked((int)frame.Length - 1)] == 13)
                frame.SetLength(frame.Length - 1);
            if (frame.Length == 0)
                throw new InvalidDataException("WORKER_COMMAND_INITIAL_READY_FRAME_EMPTY");
            return frame.ToArray();
        }
    }

    internal static int RunInitialFrameSmoke()
    {
        var expected = Encoding.UTF8.GetBytes(System.Text.Json.JsonSerializer.Serialize(new { type = "ready" }));
        using (var valid = new MemoryStream(expected.Concat(new byte[] { 10 }).ToArray()))
        {
            var actual = ReadInitialReadyFrameAsync(valid, CancellationToken.None)
                .GetAwaiter().GetResult();
            if (!actual.SequenceEqual(expected))
                throw new InvalidOperationException("WORKER_COMMAND_INITIAL_READY_FRAME_PARSE_FAILED");
        }

        var trailing = expected.Concat(new byte[] { 10, 123, 125, 10 }).ToArray();
        ExpectInitialFrameFailure(
            trailing, "WORKER_COMMAND_INITIAL_READY_FRAME_TRAILING_DATA");
        ExpectInitialFrameFailure(
            expected, "WORKER_COMMAND_INITIAL_READY_FRAME_TRUNCATED");
        ExpectInitialFrameFailure(
            new byte[MaximumInitialReadyFrameBytes + 1],
            "WORKER_COMMAND_INITIAL_READY_FRAME_TOO_LARGE");

        Console.WriteLine("WORKER_COMMAND_INITIAL_READY_FRAME_PARSE=PASS");
        Console.WriteLine("WORKER_COMMAND_INITIAL_READY_FRAME_TRAILING_DATA=PASS");
        Console.WriteLine("WORKER_COMMAND_INITIAL_READY_FRAME_TRUNCATION=PASS");
        Console.WriteLine("WORKER_COMMAND_INITIAL_READY_FRAME_LIMIT=PASS");
        return 0;
    }

    private static void ExpectInitialFrameFailure(byte[] bytes, string expectedCode)
    {
        try
        {
            using var source = new MemoryStream(bytes);
            _ = ReadInitialReadyFrameAsync(source, CancellationToken.None)
                .GetAwaiter().GetResult();
        }
        catch (InvalidDataException error) when (StringComparer.Ordinal.Equals(error.Message, expectedCode))
        {
            return;
        }
        catch (EndOfStreamException error) when (StringComparer.Ordinal.Equals(error.Message, expectedCode))
        {
            return;
        }

        throw new InvalidOperationException("Expected WorkerCommand frame rejection was not observed: " + expectedCode);
    }

    public void Dispose() => Interlocked.Exchange(ref server, null)?.Dispose();

    private static class Native
    {
        [System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
        [return: System.Runtime.InteropServices.MarshalAs(System.Runtime.InteropServices.UnmanagedType.Bool)]
        internal static extern bool GetNamedPipeClientProcessId(
            Microsoft.Win32.SafeHandles.SafePipeHandle pipe, out uint clientProcessId);

    }
}
