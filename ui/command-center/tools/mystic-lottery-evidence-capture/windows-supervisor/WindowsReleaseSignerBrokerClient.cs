using System.Buffers.Binary;
using System.ComponentModel;
using System.IO.Pipes;
using System.Runtime.InteropServices;
using System.Security.Principal;
using Microsoft.Win32.SafeHandles;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// Client transport for the separate MysticOS Release Signer Broker.
/// This helper does not hold signing keys or choose a key ID.
/// </summary>
public static class WindowsReleaseSignerBrokerClient
{
    public const string PipeName = "MysticOS.ReleaseSignerBroker.v1";
    public const string RequiredServiceIdentity = @"NT SERVICE\MysticOSSupervisor";
    private const string RequiredBrokerIdentity = @"NT SERVICE\MysticOSReleaseSignerBroker";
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
        VerifyServerIdentity(pipe);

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

    private static void VerifyServerIdentity(NamedPipeClientStream pipe)
    {
        if (!Native.GetNamedPipeServerProcessId(pipe.SafePipeHandle, out var processId) || processId == 0)
            throw new UnauthorizedAccessException($"Release Signer broker server PID is unavailable: {Marshal.GetLastWin32Error()}.");

        var expectedSid = new NTAccount(RequiredBrokerIdentity)
            .Translate(typeof(SecurityIdentifier))
            .Value;

        using var processHandle = Native.OpenProcess(0x1000, false, processId);
        if (processHandle.IsInvalid)
            throw new Win32Exception(Marshal.GetLastWin32Error());

        if (!Native.ProcessIdToSessionId(processId, out var sessionId) || sessionId != 0)
            throw new UnauthorizedAccessException("Release Signer broker server must run in Session 0.");

        if (!Native.OpenProcessToken(processHandle, 0x0008, out var token))
            throw new Win32Exception(Marshal.GetLastWin32Error());

        try
        {
            var actualSid = ReadTokenUserSid(token);
            if (!StringComparer.Ordinal.Equals(actualSid, expectedSid))
                throw new UnauthorizedAccessException("Named-pipe server token is not the approved Release Signer virtual service account.");

            if (!Native.GetNamedPipeServerProcessId(pipe.SafePipeHandle, out var currentServerProcessId) ||
                currentServerProcessId != processId)
                throw new UnauthorizedAccessException("Named-pipe server process identity changed during authentication.");
        }
        finally
        {
            Native.CloseHandle(token);
        }
    }

    private static string ReadTokenUserSid(IntPtr token)
    {
        _ = Native.GetTokenInformation(token, 1, IntPtr.Zero, 0, out var required);
        var error = Marshal.GetLastWin32Error();
        if (required == 0 || error != 122)
            throw new Win32Exception(error);

        var buffer = Marshal.AllocHGlobal(checked((int)required));
        try
        {
            if (!Native.GetTokenInformation(token, 1, buffer, required, out _))
                throw new Win32Exception(Marshal.GetLastWin32Error());

            var user = Marshal.PtrToStructure<Native.TokenUser>(buffer);
            return new SecurityIdentifier(user.UserSid).Value;
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static class Native
    {
#pragma warning disable CS0649
        [StructLayout(LayoutKind.Sequential)]
        internal struct TokenUser
        {
            public IntPtr UserSid;
            public uint Attributes;
        }
#pragma warning restore CS0649

        [DllImport("kernel32.dll", SetLastError = true)]
        internal static extern bool GetNamedPipeServerProcessId(SafePipeHandle pipe, out uint serverProcessId);

        [DllImport("kernel32.dll", SetLastError = true)]
        internal static extern SafeProcessHandle OpenProcess(uint desiredAccess, bool inheritHandle, uint processId);

        [DllImport("kernel32.dll", SetLastError = true)]
        internal static extern bool ProcessIdToSessionId(uint processId, out uint sessionId);

        [DllImport("advapi32.dll", SetLastError = true)]
        internal static extern bool OpenProcessToken(SafeProcessHandle process, uint desiredAccess, out IntPtr token);

        [DllImport("advapi32.dll", SetLastError = true)]
        internal static extern bool GetTokenInformation(
            IntPtr token,
            int tokenInformationClass,
            IntPtr tokenInformation,
            uint tokenInformationLength,
            out uint returnLength);

        [DllImport("kernel32.dll")]
        internal static extern bool CloseHandle(IntPtr handle);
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
