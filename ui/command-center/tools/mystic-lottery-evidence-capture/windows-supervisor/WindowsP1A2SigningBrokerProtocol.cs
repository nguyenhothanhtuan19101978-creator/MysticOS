using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// Strict, bounded transport codec for the P1-A2 signing broker.
/// This protocol is deliberately separate from the P5 Release Signer protocol.
/// </summary>
internal static class WindowsP1A2SigningBrokerProtocol
{
    internal const string PipeName = "MysticOS.P1A2.SigningBroker.v1";
    internal const string Operation = "sign-p1-a2-deployment-manifest-v2";
    internal const int MaximumManifestBytes = 1024 * 1024;
    internal const int MaximumRequestPayloadBytes = 2 * 1024 * 1024;
    internal const int MaximumResponsePayloadBytes = 16 * 1024;
    private const int MaximumJsonDepth = 8;
    private static readonly UTF8Encoding StrictUtf8 = new(false, true);

    internal sealed record Request(Guid RequestId, byte[] ManifestBytes);

    internal sealed record Attestation(
        string KeyId,
        string ManifestSha256,
        string Signature);

    internal static Request ParseRequest(ReadOnlySpan<byte> payload)
    {
        if (payload.IsEmpty || payload.Length > MaximumRequestPayloadBytes)
            throw new ProtocolException("REQUEST_SIZE_INVALID");

        string json;
        try
        {
            json = StrictUtf8.GetString(payload);
        }
        catch (DecoderFallbackException)
        {
            throw new ProtocolException("REQUEST_UTF8_INVALID");
        }

        try
        {
            using var document = JsonDocument.Parse(json, new JsonDocumentOptions
            {
                AllowTrailingCommas = false,
                CommentHandling = JsonCommentHandling.Disallow,
                MaxDepth = MaximumJsonDepth
            });
            var root = document.RootElement;
            RequireExactObjectKeys(root, "schemaVersion", "requestId", "operation", "manifestBase64");

            if (!root.GetProperty("schemaVersion").TryGetInt32(out var version) || version != 1)
                throw new ProtocolException("REQUEST_SCHEMA_UNSUPPORTED");

            var requestIdText = RequiredString(root, "requestId");
            if (!Guid.TryParseExact(requestIdText, "D", out var requestId) ||
                !StringComparer.Ordinal.Equals(requestId.ToString("D"), requestIdText))
                throw new ProtocolException("REQUEST_ID_INVALID");

            if (!StringComparer.Ordinal.Equals(RequiredString(root, "operation"), Operation))
                throw new ProtocolException("REQUEST_OPERATION_UNSUPPORTED");

            var manifestBase64 = RequiredString(root, "manifestBase64");
            byte[] manifestBytes;
            try
            {
                manifestBytes = Convert.FromBase64String(manifestBase64);
            }
            catch (FormatException)
            {
                throw new ProtocolException("REQUEST_MANIFEST_BASE64_INVALID");
            }

            if (manifestBytes.Length is 0 or > MaximumManifestBytes ||
                !StringComparer.Ordinal.Equals(Convert.ToBase64String(manifestBytes), manifestBase64))
            {
                CryptographicOperations.ZeroMemory(manifestBytes);
                throw new ProtocolException("REQUEST_MANIFEST_ENCODING_INVALID");
            }

            return new Request(requestId, manifestBytes);
        }
        catch (JsonException)
        {
            throw new ProtocolException("REQUEST_JSON_INVALID");
        }
        catch (InvalidOperationException)
        {
            throw new ProtocolException("REQUEST_SCHEMA_INVALID");
        }
    }

    internal static async Task<Request> ReadRequestFrameAsync(
        Stream pipe,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(pipe);
        var header = new byte[sizeof(uint)];
        await ReadExactlyAsync(pipe, header, cancellationToken).ConfigureAwait(false);
        var payloadLength = BinaryPrimitives.ReadUInt32LittleEndian(header);
        if (payloadLength is 0 or > MaximumRequestPayloadBytes)
            throw new ProtocolException("REQUEST_FRAME_LENGTH_INVALID");

        var payload = new byte[checked((int)payloadLength)];
        await ReadExactlyAsync(pipe, payload, cancellationToken).ConfigureAwait(false);
        try
        {
            return ParseRequest(payload);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(payload);
        }
    }

    internal static byte[] SerializeSuccess(Guid requestId, Attestation attestation)
    {
        ArgumentNullException.ThrowIfNull(attestation);
        if (string.IsNullOrWhiteSpace(attestation.KeyId) ||
            !System.Text.RegularExpressions.Regex.IsMatch(
                attestation.ManifestSha256, "^sha256:[0-9a-f]{64}$",
                System.Text.RegularExpressions.RegexOptions.CultureInvariant) ||
            !IsCanonicalSignature(attestation.Signature))
            throw new ProtocolException("RESPONSE_ATTESTATION_INVALID");

        using var output = new MemoryStream();
        using (var writer = new Utf8JsonWriter(output))
        {
            writer.WriteStartObject();
            writer.WriteNumber("schemaVersion", 1);
            writer.WriteString("requestId", requestId.ToString("D"));
            writer.WriteBoolean("ok", true);
            writer.WritePropertyName("attestation");
            writer.WriteStartObject();
            writer.WriteNumber("schemaVersion", 1);
            writer.WriteString("attestationType", "mysticos-p1-a2-deployment-manifest-v2");
            writer.WriteString("algorithm", "Ed25519");
            writer.WriteString("keyId", attestation.KeyId);
            writer.WriteString("manifestSha256", attestation.ManifestSha256);
            writer.WriteString("signature", attestation.Signature);
            writer.WriteEndObject();
            writer.WriteEndObject();
        }

        var result = output.ToArray();
        if (result.Length > MaximumResponsePayloadBytes)
            throw new ProtocolException("RESPONSE_SIZE_INVALID");
        return result;
    }

    internal static byte[] SerializeFailure(Guid requestId, string errorCode)
    {
        if (!System.Text.RegularExpressions.Regex.IsMatch(
                errorCode, "^[A-Z0-9_]{1,64}$",
                System.Text.RegularExpressions.RegexOptions.CultureInvariant))
            throw new ArgumentException("Broker error code is not stable or bounded.", nameof(errorCode));

        using var output = new MemoryStream();
        using (var writer = new Utf8JsonWriter(output))
        {
            writer.WriteStartObject();
            writer.WriteNumber("schemaVersion", 1);
            writer.WriteString("requestId", requestId.ToString("D"));
            writer.WriteBoolean("ok", false);
            writer.WriteString("error", errorCode);
            writer.WriteEndObject();
        }
        var result = output.ToArray();
        if (result.Length > MaximumResponsePayloadBytes)
            throw new ProtocolException("RESPONSE_SIZE_INVALID");
        return result;
    }

    internal static async Task WriteResponseFrameAsync(
        Stream pipe,
        ReadOnlyMemory<byte> payload,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(pipe);
        if (payload.IsEmpty || payload.Length > MaximumResponsePayloadBytes)
            throw new ProtocolException("RESPONSE_FRAME_LENGTH_INVALID");

        var header = new byte[sizeof(uint)];
        BinaryPrimitives.WriteUInt32LittleEndian(header, checked((uint)payload.Length));
        await pipe.WriteAsync(header, cancellationToken).ConfigureAwait(false);
        await pipe.WriteAsync(payload, cancellationToken).ConfigureAwait(false);
        await pipe.FlushAsync(cancellationToken).ConfigureAwait(false);
    }

    internal static int RunSmoke()
    {
        var requestId = Guid.Parse("b3d6b23e-15e4-4f16-8e6c-0cbf2c93a071");
        var manifest = Encoding.UTF8.GetBytes("{\"schemaVersion\":2}");
        var requestJson = JsonSerializer.SerializeToUtf8Bytes(new
        {
            schemaVersion = 1,
            requestId = requestId.ToString("D"),
            operation = Operation,
            manifestBase64 = Convert.ToBase64String(manifest)
        });
        var parsed = ParseRequest(requestJson);
        if (parsed.RequestId != requestId || !parsed.ManifestBytes.SequenceEqual(manifest))
            throw new InvalidOperationException("P1A2_PROTOCOL_VALID_REQUEST_FAILED");
        CryptographicOperations.ZeroMemory(parsed.ManifestBytes);
        Console.WriteLine("P1A2_PROTOCOL_REQUEST_POSITIVE=PASS");

        using (var framed = new MemoryStream())
        {
            var header = new byte[sizeof(uint)];
            BinaryPrimitives.WriteUInt32LittleEndian(header, checked((uint)requestJson.Length));
            framed.Write(header);
            framed.Write(requestJson);
            framed.Position = 0;
            var framedRequest = ReadRequestFrameAsync(framed, CancellationToken.None).GetAwaiter().GetResult();
            if (framedRequest.RequestId != requestId || !framedRequest.ManifestBytes.SequenceEqual(manifest))
                throw new InvalidOperationException("P1A2_PROTOCOL_FRAME_ROUNDTRIP_FAILED");
            CryptographicOperations.ZeroMemory(framedRequest.ManifestBytes);
        }
        Console.WriteLine("P1A2_PROTOCOL_LITTLE_ENDIAN_FRAME=PASS");

        using (var truncated = new MemoryStream(new byte[] { 4, 0, 0, 0, 0x7b }))
        {
            try
            {
                _ = ReadRequestFrameAsync(truncated, CancellationToken.None).GetAwaiter().GetResult();
                throw new InvalidOperationException("P1A2_PROTOCOL_TRUNCATED_FRAME_ACCEPTED");
            }
            catch (ProtocolException error) when (error.Code == "REQUEST_FRAME_TRUNCATED")
            {
                Console.WriteLine("P1A2_PROTOCOL_TRUNCATED_FRAME_REJECTION=PASS");
            }
        }

        ExpectRejected(requestJson.Concat(Encoding.UTF8.GetBytes("x")).ToArray(), "REQUEST_JSON_INVALID");
        var duplicate = Encoding.UTF8.GetBytes(
            "{\"schemaVersion\":1,\"requestId\":\"b3d6b23e-15e4-4f16-8e6c-0cbf2c93a071\",\"requestId\":\"b3d6b23e-15e4-4f16-8e6c-0cbf2c93a071\",\"operation\":\"sign-p1-a2-deployment-manifest-v2\",\"manifestBase64\":\"e30=\"}");
        ExpectRejected(duplicate, "REQUEST_SCHEMA_INVALID");
        Console.WriteLine("P1A2_PROTOCOL_DUPLICATE_FIELD_REJECTION=PASS");

        var unknown = Encoding.UTF8.GetBytes(
            "{\"schemaVersion\":1,\"requestId\":\"b3d6b23e-15e4-4f16-8e6c-0cbf2c93a071\",\"operation\":\"sign-p1-a2-deployment-manifest-v2\",\"manifestBase64\":\"e30=\",\"keyId\":\"caller-controlled\"}");
        ExpectRejected(unknown, "REQUEST_SCHEMA_INVALID");
        Console.WriteLine("P1A2_PROTOCOL_UNKNOWN_FIELD_REJECTION=PASS");

        var invalidBase64 = Encoding.UTF8.GetBytes(
            "{\"schemaVersion\":1,\"requestId\":\"b3d6b23e-15e4-4f16-8e6c-0cbf2c93a071\",\"operation\":\"sign-p1-a2-deployment-manifest-v2\",\"manifestBase64\":\"@@@@\"}");
        ExpectRejected(invalidBase64, "REQUEST_MANIFEST_BASE64_INVALID");
        Console.WriteLine("P1A2_PROTOCOL_BASE64_REJECTION=PASS");

        var signature = Convert.ToBase64String(new byte[64]);
        var response = SerializeSuccess(requestId, new Attestation(
            "mysticos-p1-a2-deployment-ed25519-m2-2026-01",
            "sha256:" + new string('a', 64),
            signature));
        using (var responseDocument = JsonDocument.Parse(response))
        {
            var root = responseDocument.RootElement;
            RequireExactObjectKeys(root, "schemaVersion", "requestId", "ok", "attestation");
            RequireExactObjectKeys(root.GetProperty("attestation"),
                "schemaVersion", "attestationType", "algorithm", "keyId",
                "manifestSha256", "signature");
            if (root.GetProperty("requestId").GetString() != requestId.ToString("D") ||
                !root.GetProperty("ok").GetBoolean() ||
                Convert.FromBase64String(root.GetProperty("attestation").GetProperty("signature").GetString()!).Length != 64)
                throw new InvalidOperationException("P1A2_PROTOCOL_SUCCESS_RESPONSE_FAILED");
        }
        Console.WriteLine("P1A2_PROTOCOL_SUCCESS_RESPONSE=PASS");

        var failure = SerializeFailure(requestId, "REQUEST_SCHEMA_INVALID");
        using (var failureDocument = JsonDocument.Parse(failure))
        {
            var root = failureDocument.RootElement;
            RequireExactObjectKeys(root, "schemaVersion", "requestId", "ok", "error");
            if (root.GetProperty("ok").GetBoolean() ||
                root.GetProperty("error").GetString() != "REQUEST_SCHEMA_INVALID")
                throw new InvalidOperationException("P1A2_PROTOCOL_FAILURE_RESPONSE_FAILED");
        }
        Console.WriteLine("P1A2_PROTOCOL_FAILURE_RESPONSE=PASS");
        return 0;
    }

    private static bool IsCanonicalSignature(string value)
    {
        try
        {
            var bytes = Convert.FromBase64String(value);
            return bytes.Length == 64 && StringComparer.Ordinal.Equals(Convert.ToBase64String(bytes), value);
        }
        catch (FormatException)
        {
            return false;
        }
    }

    private static string RequiredString(JsonElement root, string name)
    {
        var property = root.GetProperty(name);
        if (property.ValueKind != JsonValueKind.String ||
            string.IsNullOrWhiteSpace(property.GetString()))
            throw new ProtocolException("REQUEST_SCHEMA_INVALID");
        return property.GetString()!;
    }

    private static void RequireExactObjectKeys(JsonElement value, params string[] expected)
    {
        if (value.ValueKind != JsonValueKind.Object)
            throw new ProtocolException("REQUEST_SCHEMA_INVALID");

        var actual = new HashSet<string>(StringComparer.Ordinal);
        foreach (var property in value.EnumerateObject())
        {
            if (!actual.Add(property.Name))
                throw new ProtocolException("REQUEST_SCHEMA_INVALID");
        }

        if (actual.Count != expected.Length || expected.Any(key => !actual.Contains(key)))
            throw new ProtocolException("REQUEST_SCHEMA_INVALID");
    }

    private static async Task ReadExactlyAsync(
        Stream stream,
        Memory<byte> destination,
        CancellationToken cancellationToken)
    {
        var offset = 0;
        while (offset < destination.Length)
        {
            var read = await stream.ReadAsync(destination[offset..], cancellationToken).ConfigureAwait(false);
            if (read == 0)
                throw new ProtocolException("REQUEST_FRAME_TRUNCATED");
            offset += read;
        }
    }

    private static void ExpectRejected(byte[] payload, string expectedCode)
    {
        try
        {
            _ = ParseRequest(payload);
        }
        catch (ProtocolException error) when (StringComparer.Ordinal.Equals(error.Code, expectedCode))
        {
            return;
        }
        throw new InvalidOperationException("P1A2_PROTOCOL_NEGATIVE_CASE_FAILED:" + expectedCode);
    }

    internal sealed class ProtocolException(string code) : Exception(code)
    {
        internal string Code { get; } = code;
    }
}
