using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// Strict JSON-lines v1 framing and serialized relay for the Supervisor control
/// loopback. The caller must validate the Node ready frame against trusted
/// deployment expectations before any control request is forwarded.
/// </summary>
internal static class WindowsSupervisorControlPipeProtocol
{
    internal const int ProtocolVersion = 1;
    internal const int MaximumFrameBytes = 8 * 1024 * 1024;
    internal const int MaximumResponseFrameBytes = 65 * 1024 * 1024;
    internal const int MaximumSessionRequests = 65_536;

    private static readonly byte[] LineFeed = new byte[] { (byte)'\n' };
    private static readonly Regex RequestIdPattern = new(
        "^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$", RegexOptions.CultureInvariant);
    private static readonly Regex AttemptIdPattern = new(
        "^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$", RegexOptions.CultureInvariant);
    private static readonly Regex ErrorCodePattern = new(
        "^[A-Z0-9_]{1,80}$", RegexOptions.CultureInvariant);
    private static readonly Regex DigestPattern = new(
        "^[0-9a-f]{64}$", RegexOptions.CultureInvariant);

    internal static async Task RunRelayAsync(
        WindowsSupervisorControlPipeConnection control,
        Stream workerCommand,
        uint admittedNodeProcessId,
        WindowsDeploymentManifest deploymentManifest,
        ReadOnlyMemory<byte> initialWorkerReadyFrame,
        CancellationToken cancellationToken,
        Action? readyValidated = null)
    {
        ArgumentNullException.ThrowIfNull(control);
        ArgumentNullException.ThrowIfNull(workerCommand);
        ArgumentNullException.ThrowIfNull(deploymentManifest);
        if (!control.Server.CanRead || !control.Server.CanWrite ||
            !control.Client.CanRead || !control.Client.CanWrite ||
            !workerCommand.CanRead || !workerCommand.CanWrite)
            throw new ArgumentException("BROKER_CONTROL_STREAM_NOT_DUPLEX");
        var expectedCoordinatorSchemaVersion = deploymentManifest.CoordinatorSchemaVersion;
        var expectedDigest = deploymentManifest.ParticipantManifestDigest;
        if (admittedNodeProcessId == 0 ||
            expectedCoordinatorSchemaVersion != WindowsDeploymentManifest.SupportedCoordinatorSchemaVersion ||
            deploymentManifest.ParticipantManifestSchemaVersion != WindowsDeploymentManifest.SupportedParticipantManifestSchemaVersion ||
            !DigestPattern.IsMatch(expectedDigest) ||
            !StringComparer.Ordinal.Equals(expectedDigest, WindowsDeploymentManifest.SupportedParticipantManifestDigest))
            throw new ArgumentException("BROKER_READY_EXPECTATION_INVALID");

        var controlReader = new JsonLineFrameReader(
            control.Server, MaximumFrameBytes, "BROKER_REQUEST_FRAME_TOO_LARGE");
        var workerReader = new JsonLineFrameReader(
            workerCommand, MaximumResponseFrameBytes, "BROKER_RESPONSE_FRAME_TOO_LARGE");

        if (initialWorkerReadyFrame.IsEmpty ||
            initialWorkerReadyFrame.Length > MaximumFrameBytes)
            throw new ProtocolException("BROKER_READY_FRAME_SIZE_INVALID");
        var readyFrame = initialWorkerReadyFrame.ToArray();
        if (TryValidateFatalFrame(readyFrame, out _))
        {
            await WriteFrameAsync(control.Server, readyFrame, cancellationToken).ConfigureAwait(false);
            return;
        }
        ValidateReadyFrame(
            readyFrame, admittedNodeProcessId,
            expectedCoordinatorSchemaVersion, expectedDigest);
        readyValidated?.Invoke();

        var seenRequestIds = new HashSet<string>(StringComparer.Ordinal);
        while (!cancellationToken.IsCancellationRequested)
        {
            byte[]? requestFrame;
            try
            {
                requestFrame = await controlReader.ReadFrameAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (ProtocolException error)
            {
                await WriteFatalFrameAsync(control.Server, error.Code, cancellationToken)
                    .ConfigureAwait(false);
                return;
            }
            if (requestFrame is null)
                return;

            string requestId;
            try
            {
                requestId = ValidateRequestFrame(requestFrame, seenRequestIds);
            }
            catch (ProtocolException error)
            {
                await WriteFatalFrameAsync(control.Server, error.Code, cancellationToken)
                    .ConfigureAwait(false);
                return;
            }

            await WriteFrameAsync(workerCommand, requestFrame, cancellationToken).ConfigureAwait(false);
            byte[]? responseFrame;
            try
            {
                responseFrame = await workerReader.ReadFrameAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (ProtocolException error)
            {
                await WriteFatalFrameAsync(control.Server, error.Code, cancellationToken)
                    .ConfigureAwait(false);
                return;
            }
            if (responseFrame is null)
            {
                await WriteFatalFrameAsync(control.Server, "BROKER_WORKER_RESPONSE_MISSING", cancellationToken)
                    .ConfigureAwait(false);
                return;
            }

            try
            {
                var responseKind = ValidateResponseFrame(responseFrame, requestId);
                await WriteFrameAsync(control.Server, responseFrame, cancellationToken).ConfigureAwait(false);
                if (responseKind == ControlResponseKind.Fatal)
                    return;
            }
            catch (ProtocolException error)
            {
                await WriteFatalFrameAsync(control.Server, error.Code, cancellationToken)
                    .ConfigureAwait(false);
                return;
            }
        }
    }

    internal static string ValidateRequestFrame(
        ReadOnlyMemory<byte> frame,
        ISet<string> seenRequestIds)
    {
        ArgumentNullException.ThrowIfNull(seenRequestIds);
        using var document = ParseJson(frame, "BROKER_REQUEST_JSON_INVALID");
        var root = document.RootElement;
        if (root.ValueKind != JsonValueKind.Object)
            throw new ProtocolException("BROKER_REQUEST_ENVELOPE_INVALID");
        if (!TryInt32(root, "protocolVersion", out var version) ||
            version != ProtocolVersion ||
            !TryString(root, "requestId", out var requestId) ||
            !RequestIdPattern.IsMatch(requestId) ||
            !TryString(root, "type", out var type))
            throw new ProtocolException("BROKER_REQUEST_ENVELOPE_INVALID");

        var valid = type switch
        {
            "health" => HasExactKeys(root, "protocolVersion", "requestId", "type"),
            "lottery.capture" =>
                HasExactKeys(root, "protocolVersion", "requestId", "type", "captureAttemptId", "request") &&
                TryString(root, "captureAttemptId", out var lotteryAttempt) &&
                AttemptIdPattern.IsMatch(lotteryAttempt),
            "xosomb.capture" =>
                HasExactKeys(root, "protocolVersion", "requestId", "type", "captureAttemptId", "input") &&
                TryString(root, "captureAttemptId", out var xosombAttempt) &&
                AttemptIdPattern.IsMatch(xosombAttempt) &&
                root.GetProperty("input").ValueKind == JsonValueKind.Object,
            _ => false
        };
        if (!valid)
            throw new ProtocolException("BROKER_REQUEST_SCHEMA_REJECTED");

        if (seenRequestIds.Contains(requestId))
            throw new ProtocolException("BROKER_REQUEST_ID_REUSED");
        if (seenRequestIds.Count >= MaximumSessionRequests)
            throw new ProtocolException("BROKER_SESSION_REQUEST_LIMIT");
        seenRequestIds.Add(requestId);
        return requestId;
    }

    internal static void ValidateReadyFrame(
        ReadOnlyMemory<byte> frame,
        uint expectedProcessId,
        int expectedSchemaVersion,
        string expectedParticipantManifestDigest)
    {
        if (expectedProcessId == 0 || expectedSchemaVersion < 1 ||
            !DigestPattern.IsMatch(expectedParticipantManifestDigest ?? string.Empty))
            throw new ArgumentException("BROKER_READY_EXPECTATION_INVALID");

        using var document = ParseJson(frame, "BROKER_READY_JSON_INVALID");
        var root = document.RootElement;
        if (!HasExactKeys(root,
                "protocolVersion", "type", "processId", "supportedOperations", "coordinator") ||
            !TryInt32(root, "protocolVersion", out var version) ||
            version != ProtocolVersion ||
            !TryString(root, "type", out var type) ||
            !StringComparer.Ordinal.Equals(type, "ready") ||
            !TryUInt32(root, "processId", out var processId) ||
            processId != expectedProcessId)
            throw new ProtocolException("BROKER_READY_FRAME_REJECTED");

        var operations = root.GetProperty("supportedOperations");
        var expectedOperations = new[] { "health", "lottery.capture", "xosomb.capture" };
        if (operations.ValueKind != JsonValueKind.Array ||
            operations.GetArrayLength() != expectedOperations.Length ||
            operations.EnumerateArray().Any(item => item.ValueKind != JsonValueKind.String) ||
            !operations.EnumerateArray().Select(item => item.GetString()!)
                .SequenceEqual(expectedOperations, StringComparer.Ordinal))
            throw new ProtocolException("BROKER_READY_OPERATIONS_REJECTED");

        var coordinator = root.GetProperty("coordinator");
        if (!HasExactKeys(coordinator, "mode", "epoch", "schemaVersion", "participantManifestDigest") ||
            !TryString(coordinator, "mode", out var mode) ||
            !StringComparer.Ordinal.Equals(mode, "OPEN") ||
            !TryInt64(coordinator, "epoch", out var epoch) ||
            epoch < 0 ||
            !TryInt32(coordinator, "schemaVersion", out var schemaVersion) ||
            schemaVersion != expectedSchemaVersion ||
            !TryString(coordinator, "participantManifestDigest", out var digest) ||
            !StringComparer.Ordinal.Equals(digest, expectedParticipantManifestDigest))
            throw new ProtocolException("BROKER_READY_COORDINATOR_REJECTED");
    }

    private static ControlResponseKind ValidateResponseFrame(
        ReadOnlyMemory<byte> frame,
        string expectedRequestId)
    {
        using var document = ParseJson(frame, "BROKER_RESPONSE_JSON_INVALID");
        var root = document.RootElement;
        if (TryValidateFatalFrame(root, out _))
            return ControlResponseKind.Fatal;
        if (root.ValueKind != JsonValueKind.Object)
            throw new ProtocolException("BROKER_RESPONSE_CORRELATION_REJECTED");

        if (!TryInt32(root, "protocolVersion", out var version) ||
            version != ProtocolVersion ||
            !TryString(root, "requestId", out var requestId) ||
            !StringComparer.Ordinal.Equals(requestId, expectedRequestId) ||
            !root.TryGetProperty("ok", out var ok) ||
            ok.ValueKind is not (JsonValueKind.True or JsonValueKind.False))
            throw new ProtocolException("BROKER_RESPONSE_CORRELATION_REJECTED");

        if (ok.GetBoolean())
        {
            if (!HasExactKeys(root, "protocolVersion", "requestId", "ok", "result"))
                throw new ProtocolException("BROKER_RESPONSE_SCHEMA_REJECTED");
        }
        else
        {
            if (!HasExactKeys(root, "protocolVersion", "requestId", "ok", "error"))
                throw new ProtocolException("BROKER_RESPONSE_SCHEMA_REJECTED");
            var error = root.GetProperty("error");
            if (!HasExactKeys(error, "code", "message") ||
                !TryString(error, "code", out var code) ||
                !ErrorCodePattern.IsMatch(code) ||
                !TryString(error, "message", out _))
                throw new ProtocolException("BROKER_RESPONSE_ERROR_REJECTED");
        }

        return ControlResponseKind.Response;
    }

    internal static async Task WriteFrameAsync(
        Stream stream,
        ReadOnlyMemory<byte> frame,
        CancellationToken cancellationToken)
    {
        if (frame.Length > MaximumResponseFrameBytes ||
            frame.ToArray().Contains((byte)'\n'))
            throw new ProtocolException("BROKER_FRAME_INVALID");
        await stream.WriteAsync(frame, cancellationToken).ConfigureAwait(false);
        await stream.WriteAsync(LineFeed, cancellationToken).ConfigureAwait(false);
        await stream.FlushAsync(cancellationToken).ConfigureAwait(false);
    }

    internal static async Task WriteFatalFrameAsync(
        Stream stream, string errorCode, CancellationToken cancellationToken)
    {
        if (!ErrorCodePattern.IsMatch(errorCode))
            errorCode = "BROKER_PROTOCOL_REJECTED";
        var frame = JsonSerializer.SerializeToUtf8Bytes(new
        {
            protocolVersion = ProtocolVersion,
            type = "fatal",
            errorCode
        });
        await WriteFrameAsync(stream, frame, cancellationToken).ConfigureAwait(false);
    }

    internal static int RunSmoke()
    {
        RunSmokeAsync().GetAwaiter().GetResult();
        Console.WriteLine("SUPERVISOR_CONTROL_PROTOCOL_REQUEST_SHAPES=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PROTOCOL_REJECTIONS=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PROTOCOL_READY_VALIDATION=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PROTOCOL_RESPONSE_CORRELATION=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PROTOCOL_JSONL_BOUNDS=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PROTOCOL_SESSION_LIMITS=PASS");
        return 0;
    }

    private static async Task RunSmokeAsync()
    {
        var seen = new HashSet<string>(StringComparer.Ordinal);
        var health = Encoding.UTF8.GetBytes(
            "{\"protocolVersion\":1,\"requestId\":\"health-1\",\"type\":\"health\"}");
        var lottery = Encoding.UTF8.GetBytes(
            "{\"protocolVersion\":1,\"requestId\":\"lottery-1\",\"type\":\"lottery.capture\",\"captureAttemptId\":\"attempt-1\",\"request\":null}");
        var xosomb = Encoding.UTF8.GetBytes(
            "{\"protocolVersion\":1,\"requestId\":\"xosomb-1\",\"type\":\"xosomb.capture\",\"captureAttemptId\":\"attempt-2\",\"input\":{}}");
        if (ValidateRequestFrame(health, seen) != "health-1" ||
            ValidateRequestFrame(lottery, seen) != "lottery-1" ||
            ValidateRequestFrame(xosomb, seen) != "xosomb-1")
            throw new InvalidOperationException("SUPERVISOR_CONTROL_PROTOCOL_VALID_REQUEST_REJECTED");

        ExpectProtocolError("BROKER_REQUEST_ID_REUSED",
            () => ValidateRequestFrame(health, seen));
        ExpectProtocolError("BROKER_REQUEST_SCHEMA_REJECTED",
            () => ValidateRequestFrame(Encoding.UTF8.GetBytes(
                "{\"protocolVersion\":1,\"requestId\":\"bad-1\",\"type\":\"health\",\"extra\":true}"),
                seen));
        ExpectProtocolError("BROKER_REQUEST_JSON_INVALID",
            () => ValidateRequestFrame(new byte[] { 0xff }, seen));

        var digest = new string('a', 64);
        var ready = Encoding.UTF8.GetBytes(
            "{\"protocolVersion\":1,\"type\":\"ready\",\"processId\":42," +
            "\"supportedOperations\":[\"health\",\"lottery.capture\",\"xosomb.capture\"]," +
            "\"coordinator\":{\"mode\":\"OPEN\",\"epoch\":1,\"schemaVersion\":3," +
            "\"participantManifestDigest\":\"" + digest + "\"}}");
        ValidateReadyFrame(ready, 42, 3, digest);
        ExpectProtocolError("BROKER_READY_FRAME_REJECTED",
            () => ValidateReadyFrame(ready, 43, 3, digest));
        ExpectProtocolError("BROKER_READY_COORDINATOR_REJECTED",
            () => ValidateReadyFrame(ready, 42, 4, digest));

        var success = Encoding.UTF8.GetBytes(
            "{\"protocolVersion\":1,\"requestId\":\"health-1\",\"ok\":true,\"result\":{}}");
        if (ValidateResponseFrame(success, "health-1") != ControlResponseKind.Response)
            throw new InvalidOperationException("SUPERVISOR_CONTROL_PROTOCOL_RESPONSE_KIND_INVALID");
        ExpectProtocolError("BROKER_RESPONSE_CORRELATION_REJECTED",
            () => ValidateResponseFrame(success, "other-id"));
        var failure = Encoding.UTF8.GetBytes(
            "{\"protocolVersion\":1,\"requestId\":\"lottery-1\",\"ok\":false," +
            "\"error\":{\"code\":\"CAPTURE_REQUEST_FAILED\",\"message\":\"Capture request failed.\"}}");
        _ = ValidateResponseFrame(failure, "lottery-1");
        var fatal = Encoding.UTF8.GetBytes(
            "{\"protocolVersion\":1,\"type\":\"fatal\",\"errorCode\":\"BROKER_REQUEST_SCHEMA_REJECTED\"}");
        if (ValidateResponseFrame(fatal, "unused") != ControlResponseKind.Fatal)
            throw new InvalidOperationException("SUPERVISOR_CONTROL_PROTOCOL_FATAL_NOT_RECOGNIZED");

        var lines = Encoding.UTF8.GetBytes("{\"one\":1}\n{\"two\":2}\n");
        using (var source = new MemoryStream(lines))
        {
            var reader = new JsonLineFrameReader(source, MaximumFrameBytes, "BROKER_FRAME_TOO_LARGE");
            var first = await reader.ReadFrameAsync(CancellationToken.None).ConfigureAwait(false);
            var second = await reader.ReadFrameAsync(CancellationToken.None).ConfigureAwait(false);
            var eof = await reader.ReadFrameAsync(CancellationToken.None).ConfigureAwait(false);
            if (Encoding.UTF8.GetString(first ?? Array.Empty<byte>()) != "{\"one\":1}" ||
                Encoding.UTF8.GetString(second ?? Array.Empty<byte>()) != "{\"two\":2}" || eof is not null)
                throw new InvalidOperationException("SUPERVISOR_CONTROL_PROTOCOL_JSONL_SPLIT_INVALID");
        }

        using (var source = new MemoryStream(new byte[MaximumFrameBytes + 1]))
        {
            var reader = new JsonLineFrameReader(source, MaximumFrameBytes, "BROKER_FRAME_TOO_LARGE");
            await ExpectProtocolErrorAsync("BROKER_FRAME_TOO_LARGE",
                () => reader.ReadFrameAsync(CancellationToken.None)).ConfigureAwait(false);
        }
        using (var source = new MemoryStream(Encoding.UTF8.GetBytes("{\"truncated\":true}")))
        {
            var reader = new JsonLineFrameReader(source, MaximumFrameBytes, "BROKER_FRAME_TOO_LARGE");
            await ExpectProtocolErrorAsync("BROKER_TRUNCATED_FINAL_FRAME",
                () => reader.ReadFrameAsync(CancellationToken.None)).ConfigureAwait(false);
        }

        var bounded = new HashSet<string>(StringComparer.Ordinal);
        for (var index = 0; index < MaximumSessionRequests; index++)
            bounded.Add("request-" + index.ToString(System.Globalization.CultureInfo.InvariantCulture));
        ExpectProtocolError("BROKER_SESSION_REQUEST_LIMIT",
            () => ValidateRequestFrame(Encoding.UTF8.GetBytes(
                "{\"protocolVersion\":1,\"requestId\":\"one-more\",\"type\":\"health\"}"),
                bounded));
    }

    private static JsonDocument ParseJson(ReadOnlyMemory<byte> frame, string errorCode)
    {
        try
        {
            return JsonDocument.Parse(frame, new JsonDocumentOptions { MaxDepth = 64 });
        }
        catch (JsonException)
        {
            throw new ProtocolException(errorCode);
        }
    }

    private static bool HasExactKeys(JsonElement value, params string[] expected)
    {
        if (value.ValueKind != JsonValueKind.Object)
            return false;
        var actual = value.EnumerateObject().Select(property => property.Name).ToArray();
        return actual.Length == expected.Length &&
            actual.Distinct(StringComparer.Ordinal).Count() == actual.Length &&
            actual.Order(StringComparer.Ordinal)
                .SequenceEqual(expected.Order(StringComparer.Ordinal), StringComparer.Ordinal);
    }

    private static bool TryString(JsonElement value, string name, out string result)
    {
        result = string.Empty;
        if (!value.TryGetProperty(name, out var property) ||
            property.ValueKind != JsonValueKind.String)
            return false;
        result = property.GetString() ?? string.Empty;
        return true;
    }

    private static bool TryInt32(JsonElement value, string name, out int result)
    {
        result = 0;
        return value.TryGetProperty(name, out var property) &&
            property.ValueKind == JsonValueKind.Number && property.TryGetInt32(out result);
    }

    private static bool TryUInt32(JsonElement value, string name, out uint result)
    {
        result = 0;
        return value.TryGetProperty(name, out var property) &&
            property.ValueKind == JsonValueKind.Number && property.TryGetUInt32(out result);
    }

    private static bool TryInt64(JsonElement value, string name, out long result)
    {
        result = 0;
        return value.TryGetProperty(name, out var property) &&
            property.ValueKind == JsonValueKind.Number && property.TryGetInt64(out result);
    }

    private static bool TryValidateFatalFrame(ReadOnlyMemory<byte> frame, out string errorCode)
    {
        try
        {
            using var document = JsonDocument.Parse(frame);
            return TryValidateFatalFrame(document.RootElement, out errorCode);
        }
        catch (JsonException)
        {
            errorCode = string.Empty;
            return false;
        }
    }

    private static bool TryValidateFatalFrame(JsonElement root, out string errorCode)
    {
        errorCode = string.Empty;
        if (!HasExactKeys(root, "protocolVersion", "type", "errorCode") ||
            !TryInt32(root, "protocolVersion", out var version) ||
            version != ProtocolVersion ||
            !TryString(root, "type", out var type) ||
            !StringComparer.Ordinal.Equals(type, "fatal") ||
            !TryString(root, "errorCode", out errorCode) ||
            !ErrorCodePattern.IsMatch(errorCode))
            return false;
        return true;
    }

    private static void ExpectProtocolError(string expectedCode, Action action)
    {
        try
        {
            action();
        }
        catch (ProtocolException error) when (StringComparer.Ordinal.Equals(error.Code, expectedCode))
        {
            return;
        }
        throw new InvalidOperationException("Expected protocol rejection was not observed: " + expectedCode);
    }

    private static async Task ExpectProtocolErrorAsync(
        string expectedCode, Func<Task<byte[]?>> action)
    {
        try
        {
            await action().ConfigureAwait(false);
        }
        catch (ProtocolException error) when (StringComparer.Ordinal.Equals(error.Code, expectedCode))
        {
            return;
        }
        throw new InvalidOperationException("Expected protocol rejection was not observed: " + expectedCode);
    }

    private enum ControlResponseKind
    {
        Response,
        Fatal
    }

    private sealed class ProtocolException(string code) : Exception(code)
    {
        internal string Code { get; } = code;
    }

    private sealed class JsonLineFrameReader(
        Stream stream, int maximumFrameBytes, string tooLargeErrorCode)
    {
        private readonly byte[] buffer = new byte[8192];
        private int offset;
        private int count;

        internal async Task<byte[]?> ReadFrameAsync(CancellationToken cancellationToken)
        {
            using var frame = new MemoryStream();
            while (true)
            {
                if (offset == count)
                {
                    count = await stream.ReadAsync(buffer.AsMemory(), cancellationToken).ConfigureAwait(false);
                    offset = 0;
                    if (count == 0)
                    {
                        if (frame.Length == 0)
                            return null;
                        throw new ProtocolException("BROKER_TRUNCATED_FINAL_FRAME");
                    }
                }

                var newline = Array.IndexOf(buffer, (byte)'\n', offset, count - offset);
                if (newline < 0)
                {
                    var remaining = count - offset;
                    if (frame.Length + remaining > maximumFrameBytes)
                        throw new ProtocolException(tooLargeErrorCode);
                    frame.Write(buffer, offset, remaining);
                    offset = count;
                    continue;
                }

                var length = newline - offset;
                if (frame.Length + length > maximumFrameBytes)
                    throw new ProtocolException(tooLargeErrorCode);
                frame.Write(buffer, offset, length);
                offset = newline + 1;
                return frame.ToArray();
            }
        }
    }
}
