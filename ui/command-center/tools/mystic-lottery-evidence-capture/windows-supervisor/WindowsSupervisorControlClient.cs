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

            await stream.WriteAsync(frame, cancellationToken).ConfigureAwait(false);
            await stream.WriteAsync(new byte[] { (byte)'\n' }, cancellationToken).ConfigureAwait(false);
            await stream.FlushAsync(cancellationToken).ConfigureAwait(false);

            var response = await ReadFrameAsync(cancellationToken).ConfigureAwait(false);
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
        dispatchGate.Dispose();
    }
}
