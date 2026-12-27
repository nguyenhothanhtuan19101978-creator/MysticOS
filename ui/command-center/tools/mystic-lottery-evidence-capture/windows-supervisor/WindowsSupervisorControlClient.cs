using System.IO.Pipes;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// In-process-only request API for the Supervisor-owned control loopback.
/// It is never exposed through a listener or passed to the worker.
/// </summary>
internal sealed class WindowsSupervisorControlClient : IDisposable
{
    private const int ProtocolVersion = 1;
    private const int MaximumResponseBytes = 65 * 1024 * 1024;
    private static readonly Regex RequestIdPattern = new(
        "^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$", RegexOptions.CultureInvariant);

    private readonly Stream stream;
    private readonly SemaphoreSlim dispatchGate = new(1, 1);
    private int accepting = 1;
    private int disposed;

    internal WindowsSupervisorControlClient(WindowsSupervisorControlPipeConnection connection)
    {
        ArgumentNullException.ThrowIfNull(connection);
        if (!connection.Client.CanRead || !connection.Client.CanWrite)
            throw new ArgumentException("SUPERVISOR_CONTROL_CLIENT_NOT_DUPLEX", nameof(connection));
        stream = connection.Client;
    }

    internal Task<JsonDocument> HealthAsync(string requestId, CancellationToken cancellationToken = default) =>
        SendAsync(new { protocolVersion = ProtocolVersion, requestId, type = "health" },
            requestId, cancellationToken);

    internal Task<JsonDocument> LotteryCaptureAsync(
        string requestId, string captureAttemptId, JsonElement request,
        CancellationToken cancellationToken = default) =>
        SendAsync(new { protocolVersion = ProtocolVersion, requestId, type = "lottery.capture",
            captureAttemptId, request }, requestId, cancellationToken);

    internal Task<JsonDocument> XosombCaptureAsync(
        string requestId, string captureAttemptId, JsonElement input,
        CancellationToken cancellationToken = default) =>
        SendAsync(new { protocolVersion = ProtocolVersion, requestId, type = "xosomb.capture",
            captureAttemptId, input }, requestId, cancellationToken);

    internal static int RunSmoke()
    {
        RunSmokeAsync().GetAwaiter().GetResult();
        Console.WriteLine("SUPERVISOR_CONTROL_CLIENT_ACTIVE_REQUEST_DRAIN=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_CLIENT_ADMISSION_CLOSE=PASS");
        return 0;
    }

    private static async Task RunSmokeAsync()
    {
        var pipeName = "MysticOS.ControlClient.Smoke." + Guid.NewGuid().ToString("N");
        using var server = new NamedPipeServerStream(
            pipeName, PipeDirection.InOut, 1, PipeTransmissionMode.Byte, PipeOptions.Asynchronous);
        using var clientStream = new NamedPipeClientStream(
            ".", pipeName, PipeDirection.InOut, PipeOptions.Asynchronous);
        var acceptTask = server.WaitForConnectionAsync();
        await clientStream.ConnectAsync().ConfigureAwait(false);
        await acceptTask.ConfigureAwait(false);
        using var connection = new WindowsSupervisorControlPipeConnection(server, clientStream);
        using var client = new WindowsSupervisorControlClient(connection);
        using var reader = new StreamReader(server, Encoding.UTF8, false, 1024, leaveOpen: true);
        using var writer = new StreamWriter(server, new UTF8Encoding(false), 1024, leaveOpen: true)
        {
            AutoFlush = true
        };
        var requestReceived = new TaskCompletionSource<string>(
            TaskCreationOptions.RunContinuationsAsynchronously);
        var releaseResponse = new TaskCompletionSource<bool>(
            TaskCreationOptions.RunContinuationsAsynchronously);
        var serverTask = Task.Run(async () =>
        {
            var line = await reader.ReadLineAsync().ConfigureAwait(false)
                ?? throw new EndOfStreamException("CONTROL_CLIENT_SMOKE_REQUEST_MISSING");
            using var request = JsonDocument.Parse(line);
            var requestId = request.RootElement.GetProperty("requestId").GetString()
                ?? throw new InvalidDataException("CONTROL_CLIENT_SMOKE_REQUEST_ID_MISSING");
            requestReceived.TrySetResult(requestId);
            await releaseResponse.Task.ConfigureAwait(false);
            await writer.WriteLineAsync(JsonSerializer.Serialize(new
            {
                protocolVersion = ProtocolVersion,
                requestId,
                ok = true,
                result = new { }
            })).ConfigureAwait(false);
        });

        try
        {
            var requestTask = client.HealthAsync("drain-active-1");
            var receivedId = await requestReceived.Task.WaitAsync(TimeSpan.FromSeconds(5))
                .ConfigureAwait(false);
            if (!StringComparer.Ordinal.Equals(receivedId, "drain-active-1"))
                throw new InvalidOperationException("CONTROL_CLIENT_SMOKE_REQUEST_CORRELATION_INVALID");

            var drainTask = client.CloseAdmissionAndDrainAsync(TimeSpan.FromSeconds(5));
            await Task.Delay(25).ConfigureAwait(false);
            if (drainTask.IsCompleted)
                throw new InvalidOperationException("CONTROL_CLIENT_SMOKE_DRAIN_DID_NOT_WAIT_FOR_ACTIVE_REQUEST");

            releaseResponse.TrySetResult(true);
            using var response = await requestTask.WaitAsync(TimeSpan.FromSeconds(5))
                .ConfigureAwait(false);
            if (!await drainTask.ConfigureAwait(false))
                throw new TimeoutException("CONTROL_CLIENT_SMOKE_DRAIN_TIMEOUT");
            await serverTask.WaitAsync(TimeSpan.FromSeconds(5)).ConfigureAwait(false);

            try
            {
                using var rejected = await client.HealthAsync("after-stop-1").ConfigureAwait(false);
                throw new InvalidOperationException("CONTROL_CLIENT_SMOKE_ACCEPTED_AFTER_DRAIN");
            }
            catch (InvalidOperationException error) when (
                StringComparer.Ordinal.Equals(error.Message, "SUPERVISOR_CONTROL_ADMISSION_CLOSED"))
            {
            }
        }
        finally
        {
            releaseResponse.TrySetResult(true);
        }
    }

    private async Task<JsonDocument> SendAsync<T>(
        T request, string requestId, CancellationToken cancellationToken)
    {
        if (!RequestIdPattern.IsMatch(requestId ?? string.Empty))
            throw new ArgumentException("SUPERVISOR_CONTROL_REQUEST_ID_INVALID", nameof(requestId));

        await dispatchGate.WaitAsync(cancellationToken).ConfigureAwait(false);
        try
        {
            ObjectDisposedException.ThrowIf(Volatile.Read(ref disposed) != 0, this);
            if (Volatile.Read(ref accepting) == 0)
                throw new InvalidOperationException("SUPERVISOR_CONTROL_ADMISSION_CLOSED");

            var frame = JsonSerializer.SerializeToUtf8Bytes(request);
            if (frame.Length == 0 || frame.Length > WindowsSupervisorControlPipeProtocol.MaximumFrameBytes ||
                frame.AsSpan().Contains((byte)'\n'))
                throw new InvalidDataException("SUPERVISOR_CONTROL_REQUEST_FRAME_INVALID");

            await stream.WriteAsync(frame, CancellationToken.None).ConfigureAwait(false);
            await stream.WriteAsync(new byte[] { (byte)'\n' }, CancellationToken.None).ConfigureAwait(false);
            await stream.FlushAsync(CancellationToken.None).ConfigureAwait(false);

            var response = await ReadFrameAsync(CancellationToken.None).ConfigureAwait(false);
            using var parsed = JsonDocument.Parse(response);
            var root = parsed.RootElement;
            if (root.ValueKind != JsonValueKind.Object)
                throw new InvalidDataException("SUPERVISOR_CONTROL_RESPONSE_INVALID");
            if (root.TryGetProperty("type", out var type) &&
                type.ValueKind == JsonValueKind.String && type.GetString() == "fatal")
                throw new InvalidOperationException("SUPERVISOR_CONTROL_RELAY_FATAL");
            if (!root.TryGetProperty("requestId", out var responseId) ||
                responseId.ValueKind != JsonValueKind.String ||
                !StringComparer.Ordinal.Equals(responseId.GetString(), requestId))
                throw new InvalidDataException("SUPERVISOR_CONTROL_RESPONSE_CORRELATION_REJECTED");
            return JsonDocument.Parse(response);
        }
        finally
        {
            dispatchGate.Release();
        }
    }

    private async Task<byte[]> ReadFrameAsync(CancellationToken cancellationToken)
    {
        using var frame = new MemoryStream();
        var buffer = new byte[8192];
        while (true)
        {
            var count = await stream.ReadAsync(buffer.AsMemory(), cancellationToken).ConfigureAwait(false);
            if (count == 0)
                throw new EndOfStreamException("SUPERVISOR_CONTROL_RESPONSE_EOF");
            var newline = Array.IndexOf(buffer, (byte)'\n', 0, count);
            var length = newline >= 0 ? newline : count;
            if (frame.Length + length > MaximumResponseBytes)
                throw new InvalidDataException("SUPERVISOR_CONTROL_RESPONSE_TOO_LARGE");
            frame.Write(buffer, 0, length);
            if (newline >= 0)
            {
                if (newline + 1 != count)
                    throw new InvalidDataException("SUPERVISOR_CONTROL_RESPONSE_PIPELINED");
                return frame.ToArray();
            }
        }
    }

    internal async Task<bool> CloseAdmissionAndDrainAsync(TimeSpan timeout)
    {
        if (timeout <= TimeSpan.Zero)
            throw new ArgumentOutOfRangeException(nameof(timeout));
        Interlocked.Exchange(ref accepting, 0);
        if (!await dispatchGate.WaitAsync(timeout).ConfigureAwait(false))
            return false;
        try
        {
            DisposeClientStream();
            return true;
        }
        finally
        {
            dispatchGate.Release();
        }
    }

    private void DisposeClientStream()
    {
        if (Interlocked.Exchange(ref disposed, 1) == 0)
            stream.Dispose();
    }

    public void Dispose()
    {
        Interlocked.Exchange(ref accepting, 0);
        DisposeClientStream();
    }
}
