using System.IO.Pipes;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Win32.SafeHandles;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// Single-purpose worker-to-Supervisor object publication endpoint.
/// The caller must retain the exact admitted worker process handle for this session.
/// </summary>
internal sealed class WindowsObjectPublicationPipeServer : IDisposable
{
    private const int ProtocolVersion = 1;
    private const int PipeBufferBytes = 64 * 1024;
    private const int MaximumObjectBytes = 64 * 1024 * 1024;
    private static readonly Regex PipeNamePattern = new(
        "^MysticOS\\.LotteryEvidenceCapture\\.Publication\\.v1\\.[A-Za-z0-9-]{16,64}$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);
    private static readonly Regex RequestIdPattern = new(
        "^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    private readonly string pipeName;
    private readonly SecurityIdentifier workerSid;
    private readonly WindowsObjectPublicationPublisher publisher;
    private readonly int maximumFrameBytes;
    private readonly int maximumObjectBytes;
    private NamedPipeServerStream? initialServer;

    internal WindowsObjectPublicationPipeServer(
        string pipeName,
        string objectRoot,
        int maximumObjectBytes = MaximumObjectBytes)
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The publication pipe requires Windows.");
        ArgumentException.ThrowIfNullOrWhiteSpace(pipeName);
        if (!PipeNamePattern.IsMatch(pipeName))
            throw new ArgumentException("PUBLICATION_PIPE_NAME_INVALID", nameof(pipeName));
        if (maximumObjectBytes < 1 || maximumObjectBytes > MaximumObjectBytes)
            throw new ArgumentOutOfRangeException(nameof(maximumObjectBytes));

        this.pipeName = pipeName;
        this.maximumObjectBytes = maximumObjectBytes;
        workerSid = WindowsWorkerTokenProvider.ResolveWorkerSidForPublication();
        publisher = new WindowsObjectPublicationPublisher(objectRoot, maximumObjectBytes);
        var maximumBase64Bytes = checked(((maximumObjectBytes + 2) / 3) * 4);
        maximumFrameBytes = checked(maximumBase64Bytes + 4096);
        initialServer = CreateServerInstance();
    }

    internal static string CreatePipeName() =>
        "MysticOS.LotteryEvidenceCapture.Publication.v1." + Guid.NewGuid().ToString("N");

    internal static string CreateClientPipePath(string pipeName)
    {
        if (!PipeNamePattern.IsMatch(pipeName ?? string.Empty))
            throw new ArgumentException("PUBLICATION_PIPE_NAME_INVALID", nameof(pipeName));
        return @"\\.\pipe\" + pipeName;
    }

    internal async Task RunAsync(AdmittedProcess worker, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(worker);
        var pendingServer = Interlocked.Exchange(ref initialServer, null);
        try
        {
            while (!cancellationToken.IsCancellationRequested)
            {
                using var pipe = pendingServer ?? CreateServerInstance();
                pendingServer = null;
                try
                {
                    await pipe.WaitForConnectionAsync(cancellationToken).ConfigureAwait(false);
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    break;
                }

                try
                {
                    if (!IsExpectedProcess(pipe, worker))
                        continue;

                    // Read one bounded request before RunAsClient so the impersonation
                    // token represents a message actually received from this client.
                    var initialFrame = await ReadFrameAsync(
                        pipe, maximumFrameBytes, cancellationToken).ConfigureAwait(false);
                    if (!AuthenticateClient(pipe, worker))
                        continue;

                    await HandleAuthenticatedConnectionAsync(
                        pipe, initialFrame, cancellationToken).ConfigureAwait(false);
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    break;
                }
                catch (Exception error) when (error is IOException || error is InvalidDataException)
                {
                    // A disconnected or malformed client gets no second operation on this instance.
                }
                catch (UnauthorizedAccessException)
                {
                    // Authentication failure is intentionally silent to avoid an identity oracle.
                }
            }
        }
        finally
        {
            pendingServer?.Dispose();
        }
    }

    public void Dispose()
    {
        Interlocked.Exchange(ref initialServer, null)?.Dispose();
    }

    private NamedPipeServerStream CreateServerInstance()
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
            PipeBufferBytes,
            PipeBufferBytes,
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
        return NativePublicationPipe.GetNamedPipeClientProcessId(
                pipe.SafePipeHandle, out var clientProcessId) &&
            clientProcessId == worker.ProcessId &&
            Native.WaitForSingleObject(worker.Handle, 0) == 0x00000102 &&
            Native.GetProcessTimes(worker.Handle, out var creation, out _, out _, out _) &&
            creation.Value == worker.CreationFileTime;
    }

    private async Task HandleAuthenticatedConnectionAsync(
        NamedPipeServerStream pipe,
        byte[] frame,
        CancellationToken cancellationToken)
    {
        string requestId = string.Empty;
        try
        {
            using var document = JsonDocument.Parse(
                new UTF8Encoding(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true)
                    .GetString(frame),
                new JsonDocumentOptions { MaxDepth = 8 });

            var root = document.RootElement;
            EnsureExactKeys(root, "protocolVersion", "requestId", "type", "key", "contentHash", "bytesBase64");
            if (root.GetProperty("protocolVersion").GetInt32() != ProtocolVersion ||
                !StringComparer.Ordinal.Equals(root.GetProperty("type").GetString(), "object.publish"))
                throw new InvalidDataException("PUBLICATION_PROTOCOL_REJECTED");

            requestId = root.GetProperty("requestId").GetString() ?? string.Empty;
            if (!RequestIdPattern.IsMatch(requestId))
                throw new InvalidDataException("PUBLICATION_REQUEST_ID_INVALID");

            var key = root.GetProperty("key").GetString() ?? string.Empty;
            var contentHash = root.GetProperty("contentHash").GetString() ?? string.Empty;
            var bytesBase64 = root.GetProperty("bytesBase64").GetString() ?? string.Empty;
            var maximumBase64Bytes = checked(((maximumObjectBytes + 2) / 3) * 4);
            if (bytesBase64.Length == 0 || bytesBase64.Length > maximumBase64Bytes)
                throw new InvalidDataException("PUBLICATION_PAYLOAD_SIZE_REJECTED");

            var bytes = Convert.FromBase64String(bytesBase64);
            if (bytes.Length > maximumObjectBytes ||
                !StringComparer.Ordinal.Equals(Convert.ToBase64String(bytes), bytesBase64))
                throw new InvalidDataException("PUBLICATION_BASE64_NON_CANONICAL");

            var storageKey = publisher.Publish(key, contentHash, bytes);
            await WriteResponseAsync(pipe, new
            {
                protocolVersion = ProtocolVersion,
                requestId,
                ok = true,
                storageKey
            }, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception error) when (
            error is InvalidDataException or FormatException or ArgumentException or
                IOException or UnauthorizedAccessException or JsonException or InvalidOperationException)
        {
            if (requestId.Length > 0 && RequestIdPattern.IsMatch(requestId))
            {
                var code = error is InvalidDataException && error.Message.StartsWith(
                    "PUBLICATION_", StringComparison.Ordinal)
                    ? error.Message
                    : "PUBLICATION_FAILED";
                await WriteResponseAsync(pipe, new
                {
                    protocolVersion = ProtocolVersion,
                    requestId,
                    ok = false,
                    error = new { code }
                }, cancellationToken).ConfigureAwait(false);
            }
        }
    }

    private static void EnsureExactKeys(JsonElement root, params string[] expected)
    {
        if (root.ValueKind != JsonValueKind.Object)
            throw new InvalidDataException("PUBLICATION_ENVELOPE_INVALID");

        var actual = new HashSet<string>(StringComparer.Ordinal);
        foreach (var property in root.EnumerateObject())
        {
            if (!actual.Add(property.Name))
                throw new InvalidDataException("PUBLICATION_DUPLICATE_FIELD");
        }
        if (!actual.SetEquals(expected))
            throw new InvalidDataException("PUBLICATION_ENVELOPE_INVALID");
    }

    private static async Task<byte[]> ReadFrameAsync(
        Stream stream,
        int maximumBytes,
        CancellationToken cancellationToken)
    {
        using var frame = new MemoryStream();
        var buffer = new byte[16 * 1024];
        while (true)
        {
            var read = await stream.ReadAsync(buffer, cancellationToken).ConfigureAwait(false);
            if (read == 0)
                throw new EndOfStreamException("PUBLICATION_FRAME_TRUNCATED");

            var newline = Array.IndexOf(buffer, (byte)'\n', 0, read);
            var take = newline >= 0 ? newline : read;
            if (frame.Length + take > maximumBytes)
                throw new InvalidDataException("PUBLICATION_FRAME_TOO_LARGE");
            frame.Write(buffer, 0, take);

            if (newline >= 0)
            {
                if (newline + 1 != read)
                    throw new InvalidDataException("PUBLICATION_MULTIPLE_FRAMES_REJECTED");
                if (frame.Length > 0 && frame.GetBuffer()[checked((int)frame.Length - 1)] == (byte)'\r')
                    frame.SetLength(frame.Length - 1);
                return frame.ToArray();
            }
        }
    }

    private static async Task WriteResponseAsync(
        Stream stream,
        object response,
        CancellationToken cancellationToken)
    {
        var payload = JsonSerializer.SerializeToUtf8Bytes(response);
        var frame = new byte[payload.Length + 1];
        Buffer.BlockCopy(payload, 0, frame, 0, payload.Length);
        frame[^1] = (byte)'\n';
        await stream.WriteAsync(frame, cancellationToken).ConfigureAwait(false);
        await stream.FlushAsync(cancellationToken).ConfigureAwait(false);
    }

    private static class NativePublicationPipe
    {
        [System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
        [return: System.Runtime.InteropServices.MarshalAs(System.Runtime.InteropServices.UnmanagedType.Bool)]
        internal static extern bool GetNamedPipeClientProcessId(
            SafePipeHandle pipe, out uint clientProcessId);
    }
}
