using System.ComponentModel;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;

namespace MysticOS.WindowsSupervisor;

internal interface IWindowsP1A2TokenNativeApi
{
    IntPtr GetCurrentThread();
    bool OpenThreadToken(IntPtr threadHandle, uint desiredAccess, bool openAsSelf, out IntPtr tokenHandle, out int lastError);
    bool GetTokenInformation(IntPtr tokenHandle, int informationClass, IntPtr buffer, int bufferLength, out int returnLength, out int lastError);
    bool IsValidSid(IntPtr sid);
    uint GetLengthSid(IntPtr sid);
    bool CloseHandle(IntPtr handle);
}

/// <summary>
/// Acquires and validates the impersonated named-pipe client's token. It never
/// reads the Broker process token and never makes an authorization decision.
/// </summary>
internal sealed class WindowsP1A2ClientTokenReader
{
    private const uint TokenQuery = 0x0008;
    private const int TokenUser = 1;
    private const int TokenGroups = 2;
    private const int TokenType = 8;
    private const int TokenImpersonationLevel = 9;
    private const int TokenImpersonation = 2;
    private const int SecurityImpersonation = 2;
    private const int SecurityDelegation = 3;
    private const int ErrorInsufficientBuffer = 122;
    private const int MaximumInformationLength = WindowsP1A2TokenBufferParser.MaximumBufferLength;

    private readonly IWindowsP1A2TokenNativeApi native;

    internal WindowsP1A2ClientTokenReader(IWindowsP1A2TokenNativeApi? native = null)
    {
        this.native = native ?? WindowsP1A2TokenNativeApi.Instance;
    }

    internal WindowsP1A2ParsedTokenSnapshot ReadCurrentClientToken()
    {
        if (!OperatingSystem.IsWindows() && native is WindowsP1A2TokenNativeApi)
            throw new PlatformNotSupportedException("P1-A2 client token reading requires Windows.");

        var thread = native.GetCurrentThread();
        if (thread == IntPtr.Zero || thread == new IntPtr(-1))
            throw Reject("CLIENT_THREAD_HANDLE_INVALID");

        if (!native.OpenThreadToken(thread, TokenQuery, openAsSelf: true, out var rawToken, out var openError) ||
            rawToken == IntPtr.Zero || rawToken == new IntPtr(-1))
        {
            if (rawToken != IntPtr.Zero && rawToken != new IntPtr(-1))
                _ = native.CloseHandle(rawToken);
            throw new Win32Exception(openError, "P1A2_OPEN_THREAD_TOKEN_FAILED");
        }

        using var token = new OwnedTokenHandle(rawToken, native);
        var tokenType = ReadInt32Information(token, TokenType, "TOKEN_TYPE");
        if (tokenType != TokenImpersonation)
            throw Reject("CLIENT_TOKEN_NOT_IMPERSONATION");

        var level = ReadInt32Information(token, TokenImpersonationLevel, "TOKEN_IMPERSONATION_LEVEL");
        if (level is not (SecurityImpersonation or SecurityDelegation))
            throw Reject("CLIENT_TOKEN_IMPERSONATION_LEVEL_INSUFFICIENT");

        ValidateNativeLayout();
        using var userBuffer = ReadInformation(token, TokenUser, "TOKEN_USER");
        using var groupsBuffer = ReadInformation(token, TokenGroups, "TOKEN_GROUPS");

        var userBytes = CopyBuffer(userBuffer.Pointer, userBuffer.Length);
        var groupsBytes = CopyBuffer(groupsBuffer.Pointer, groupsBuffer.Length);
        var userAddress = unchecked((ulong)userBuffer.Pointer.ToInt64());
        var groupsAddress = unchecked((ulong)groupsBuffer.Pointer.ToInt64());

        bool ValidateSid(ulong address, int expectedLength)
        {
            var sid = new IntPtr(unchecked((long)address));
            return native.IsValidSid(sid) && native.GetLengthSid(sid) == (uint)expectedLength;
        }

        try
        {
            return WindowsP1A2TokenBufferParser.Parse(
                userBytes, userBytes.Length, userAddress,
                groupsBytes, groupsBytes.Length, groupsAddress,
                IntPtr.Size, ValidateSid);
        }
        catch (FormatException)
        {
            throw;
        }
        catch (Exception)
        {
            throw Reject("CLIENT_TOKEN_BUFFER_INVALID");
        }
    }

    private int ReadInt32Information(OwnedTokenHandle token, int informationClass, string label)
    {
        using var buffer = ReadInformation(token, informationClass, label);
        if (buffer.Length < sizeof(int))
            throw Reject(label + "_TRUNCATED");
        return Marshal.ReadInt32(buffer.Pointer);
    }

    private NativeBuffer ReadInformation(OwnedTokenHandle token, int informationClass, string label)
    {
        _ = native.GetTokenInformation(token.DangerousGetHandle(), informationClass,
            IntPtr.Zero, 0, out var requiredLength, out var sizeError);
        if (requiredLength <= 0 || requiredLength > MaximumInformationLength ||
            sizeError != ErrorInsufficientBuffer)
            throw new Win32Exception(sizeError, label + "_SIZE_QUERY_FAILED");

        var pointer = Marshal.AllocHGlobal(requiredLength);
        try
        {
            if (!native.GetTokenInformation(token.DangerousGetHandle(), informationClass,
                    pointer, requiredLength, out var returnedLength, out var queryError))
                throw new Win32Exception(queryError, label + "_QUERY_FAILED");
            if (returnedLength <= 0 || returnedLength > requiredLength ||
                returnedLength < sizeof(uint))
                throw Reject(label + "_RETURNED_LENGTH_INVALID");
            return new NativeBuffer(pointer, returnedLength);
        }
        catch
        {
            Marshal.FreeHGlobal(pointer);
            throw;
        }
    }

    private static void ValidateNativeLayout()
    {
        var pointerSize = IntPtr.Size;
        var sidAndAttributesSize = Marshal.SizeOf<NativeSidAndAttributes>();
        var tokenUserSize = Marshal.SizeOf<NativeSidAndAttributes>();
        var firstGroupOffset = Marshal.OffsetOf<NativeTokenGroupsHeader>(
            nameof(NativeTokenGroupsHeader.FirstGroup)).ToInt32();
        var expectedFirstGroupOffset = checked((sizeof(uint) + pointerSize - 1) / pointerSize * pointerSize);
        var expectedEntrySize = checked((pointerSize + sizeof(uint) + pointerSize - 1) / pointerSize * pointerSize);
        if (tokenUserSize != expectedEntrySize ||
            sidAndAttributesSize != expectedEntrySize ||
            firstGroupOffset != expectedFirstGroupOffset)
            throw Reject("CLIENT_TOKEN_NATIVE_LAYOUT_UNSUPPORTED");
    }

#pragma warning disable CS0649
    [StructLayout(LayoutKind.Sequential)]
    private struct NativeSidAndAttributes
    {
        internal IntPtr Sid;
        internal uint Attributes;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct NativeTokenGroupsHeader
    {
        internal uint GroupCount;
        internal NativeSidAndAttributes FirstGroup;
    }
#pragma warning restore CS0649

    private static byte[] CopyBuffer(IntPtr pointer, int length)
    {
        var bytes = new byte[length];
        Marshal.Copy(pointer, bytes, 0, length);
        return bytes;
    }

    private static InvalidDataException Reject(string code) => new(code);

    private sealed class NativeBuffer : IDisposable
    {
        internal NativeBuffer(IntPtr pointer, int length)
        {
            Pointer = pointer;
            Length = length;
        }

        internal IntPtr Pointer { get; private set; }
        internal int Length { get; }

        public void Dispose()
        {
            if (Pointer == IntPtr.Zero)
                return;
            Marshal.FreeHGlobal(Pointer);
            Pointer = IntPtr.Zero;
        }
    }

    private sealed class OwnedTokenHandle : SafeHandleZeroOrMinusOneIsInvalid
    {
        private readonly IWindowsP1A2TokenNativeApi native;

        internal OwnedTokenHandle(IntPtr handle, IWindowsP1A2TokenNativeApi native)
            : base(ownsHandle: true)
        {
            this.native = native;
            SetHandle(handle);
        }

        protected override bool ReleaseHandle() => native.CloseHandle(handle);
    }
}

internal sealed class WindowsP1A2TokenNativeApi : IWindowsP1A2TokenNativeApi
{
    internal static WindowsP1A2TokenNativeApi Instance { get; } = new();

    private WindowsP1A2TokenNativeApi() { }

    public IntPtr GetCurrentThread() => Native.GetCurrentThread();

    public bool OpenThreadToken(IntPtr threadHandle, uint desiredAccess, bool openAsSelf, out IntPtr tokenHandle, out int lastError)
    {
        var success = Native.OpenThreadToken(threadHandle, desiredAccess, openAsSelf, out tokenHandle);
        lastError = success ? 0 : Marshal.GetLastWin32Error();
        return success;
    }

    public bool GetTokenInformation(
        IntPtr tokenHandle, int informationClass, IntPtr buffer, int bufferLength,
        out int returnLength, out int lastError)
    {
        var success = Native.GetTokenInformation(
            tokenHandle, informationClass, buffer, bufferLength, out returnLength);
        lastError = success ? 0 : Marshal.GetLastWin32Error();
        return success;
    }

    public bool IsValidSid(IntPtr sid) => Native.IsValidSid(sid);

    public uint GetLengthSid(IntPtr sid) => Native.GetLengthSid(sid);

    public bool CloseHandle(IntPtr handle) => Native.CloseHandle(handle);

    private static class Native
    {
        [DllImport("kernel32.dll")]
        internal static extern IntPtr GetCurrentThread();

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CloseHandle(IntPtr handle);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool OpenThreadToken(
            IntPtr threadHandle, uint desiredAccess, [MarshalAs(UnmanagedType.Bool)] bool openAsSelf,
            out IntPtr tokenHandle);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetTokenInformation(
            IntPtr tokenHandle, int informationClass, IntPtr information, int informationLength,
            out int returnLength);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool IsValidSid(IntPtr sid);

        [DllImport("advapi32.dll", SetLastError = true)]
        internal static extern uint GetLengthSid(IntPtr sid);
    }
}
