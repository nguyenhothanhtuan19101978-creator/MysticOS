using System.Buffers.Binary;
using System.IO.Pipes;
using System.Security.Principal;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// Client transport for the separate MysticOS Release Signer Broker.
/// This helper does not hold signing keys or choose a key ID.
/// </summary>
public static class WindowsReleaseSignerBrokerClient
{
    public const string PipeName = "MysticOS.ReleaseSignerBroker.v1";
    public const string RequiredServiceIdentity = @"NT SERVICE\MysticOSSupervisor";
    private const byte ClientHello = 0xA7;
    private const int MaximumRequestBytes = 16 * 1024;
    private const int MaximumResponseBytes = 64 * 1024;

    public static async Task<byte[]> SendAsync(
        ReadOnlyMemory<byte> canonicalRequest,
        CancellationToken cancellationToken = default)
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The Release Signer broker client is Windows-only.");

        using var identity = WindowsIdentity.GetCurrent();
        if (!StringComparer.OrdinalIgnoreCase.Equals(identity.Name, RequiredServiceIdentity))
            throw new UnauthorizedAccessException("Only MysticOSSupervisor may call the Release Signer broker.");

        if (canonicalRequest.IsEmpty || canonicalRequest.Length > MaximumRequestBytes)
            throw new InvalidDataException("Release Signer broker request length is invalid.");

        using var pipe = new NamedPipeClientStream(
            ".",
            PipeName,
            PipeDirection.InOut,
            PipeOptions.Asynchronous,
            TokenImpersonationLevel.Identification);

        await pipe.ConnectAsync(5_000, cancellationToken).ConfigureAwait(false);

        await pipe.WriteAsync(new[] { ClientHello }, cancellationToken).ConfigureAwait(false);
        var header = new byte[sizeof(int)];
        BinaryPrimitives.WriteInt32LittleEndian(header, canonicalRequest.Length);
        await pipe.WriteAsync(header, cancellationToken).ConfigureAwait(false);
        await pipe.WriteAsync(canonicalRequest, cancellationToken).ConfigureAwait(false);
        await pipe.FlushAsync(cancellationToken).ConfigureAwait(false);

        await ReadExactlyAsync(pipe, header, cancellationToken).ConfigureAwait(false);
        var responseLength = BinaryPrimitives.ReadInt32LittleEndian(header);
        if (responseLength <= 0 || responseLength > MaximumResponseBytes)
            throw new InvalidDataException("Release Signer broker response length is invalid.");

        var response = new byte[responseLength];
        await ReadExactlyAsync(pipe, response, cancellationToken).ConfigureAwait(false);
        return response;
    }

    private static async Task ReadExactlyAsync(
        Stream stream,
        Memory<byte> buffer,
        CancellationToken cancellationToken)
    {
        var offset = 0;
        while (offset < buffer.Length)
        {
            var count = await stream.ReadAsync(buffer[offset..], cancellationToken).ConfigureAwait(false);
            if (count == 0)
                throw new EndOfStreamException("Release Signer broker closed the response prematurely.");
            offset += count;
        }
    }
}
