using System.Runtime.InteropServices;
using System.Security.Principal;
using System.Text;

internal static class Program
{
    private const int UserObjectName = 2;
    private const int UserObjectType = 3;
    private const int UserObjectUserSid = 4;
    private const int ErrorInsufficientBuffer = 122;
    private const int MaximumUserObjectBytes = 64 * 1024;
    private const uint SuccessPreloaded = 1;

    private static int Main(string[] args)
    {
        if (!OperatingSystem.IsWindows())
            return Failure(1, 50);
        if (args.Length != 1)
            return Failure(1, 87);

        try
        {
            var expected = Encoding.UTF8.GetString(Convert.FromBase64String(args[0]));
            var separator = expected.IndexOf('\n');
            if (separator <= 0 || separator == expected.Length - 1)
                return Failure(1, 87);

            var expectedStation = expected[..separator];
            var expectedDesktop = expected[(separator + 1)..];

            // Check before explicit loading: if already present, its process attach completed
            // during process startup. Otherwise LoadLibraryW exercises dynamic process attach.
            var preloadedAtEntry = Native.GetModuleHandleW("user32.dll") != IntPtr.Zero;
            var user32 = Native.LoadLibraryW("user32.dll");
            if (user32 == IntPtr.Zero)
                return Failure(2, Marshal.GetLastPInvokeError());

            var station = Native.GetProcessWindowStation();
            if (station == IntPtr.Zero)
                return Failure(3, Marshal.GetLastPInvokeError());

            var stationName = ReadString(station, UserObjectName, 4);
            var stationType = ReadString(station, UserObjectType, 5);
            _ = ReadSid(station, 6);
            if (!StringComparer.Ordinal.Equals(stationName, expectedStation) ||
                !StringComparer.Ordinal.Equals(stationType, "WindowStation"))
                return Failure(7, 0);

            var threadId = Native.GetCurrentThreadId();
            if (threadId == 0)
                return Failure(8, Marshal.GetLastPInvokeError());

            var desktop = Native.GetThreadDesktop(threadId);
            if (desktop == IntPtr.Zero)
                return Failure(9, Marshal.GetLastPInvokeError());

            var desktopName = ReadString(desktop, UserObjectName, 10);
            var desktopType = ReadString(desktop, UserObjectType, 11);
            _ = ReadSid(desktop, 12);
            if (!StringComparer.Ordinal.Equals(desktopName, expectedDesktop) ||
                !StringComparer.Ordinal.Equals(desktopType, "Desktop"))
                return Failure(13, 0);

            // Keep the connected thread alive briefly so the Supervisor can complete
            // the process/job observations without inheritable handles or a writable pipe.
            Thread.Sleep(TimeSpan.FromSeconds(4));
            return preloadedAtEntry ? (int)SuccessPreloaded : 0;
        }
        catch (ProbeFailure failure)
        {
            return Failure(failure.Stage, failure.NativeError);
        }
        catch
        {
            return Failure(14, 0);
        }
    }

    private static string ReadString(IntPtr userObject, int informationClass, byte failureStage)
    {
        _ = Native.GetUserObjectInformationW(
            userObject, informationClass, IntPtr.Zero, 0, out var requiredLength);
        var sizeError = Marshal.GetLastPInvokeError();
        if (requiredLength == 0 || requiredLength > MaximumUserObjectBytes)
            throw new ProbeFailure(failureStage, sizeError);

        var buffer = Marshal.AllocHGlobal(checked((int)requiredLength));
        try
        {
            if (!Native.GetUserObjectInformationW(
                    userObject, informationClass, buffer, requiredLength, out var actualLength))
                throw new ProbeFailure(failureStage, Marshal.GetLastPInvokeError());
            if (actualLength == 0 || actualLength > requiredLength)
                throw new ProbeFailure(failureStage, 13);

            return Marshal.PtrToStringUni(buffer)
                ?? throw new ProbeFailure(failureStage, 13);
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static string ReadSid(IntPtr userObject, byte failureStage)
    {
        _ = Native.GetUserObjectInformationW(
            userObject, UserObjectUserSid, IntPtr.Zero, 0, out var requiredLength);
        var sizeError = Marshal.GetLastPInvokeError();
        if (requiredLength == 0 || requiredLength > 256)
            throw new ProbeFailure(failureStage, sizeError);

        var buffer = Marshal.AllocHGlobal(checked((int)requiredLength));
        try
        {
            if (!Native.GetUserObjectInformationW(
                    userObject, UserObjectUserSid, buffer, requiredLength, out var actualLength))
                throw new ProbeFailure(failureStage, Marshal.GetLastPInvokeError());
            if (actualLength == 0 || actualLength > requiredLength)
                throw new ProbeFailure(failureStage, 13);
            return new SecurityIdentifier(buffer).Value;
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static int Failure(byte stage, int nativeError) =>
        unchecked((int)(0x55000000u | ((uint)stage << 16) | ((uint)nativeError & 0xFFFFu)));

    private sealed class ProbeFailure(byte stage, int nativeError) : Exception
    {
        internal byte Stage { get; } = stage;
        internal int NativeError { get; } = nativeError;
    }

    private static class Native
    {
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, EntryPoint = "GetModuleHandleW")]
        internal static extern IntPtr GetModuleHandleW(string moduleName);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, EntryPoint = "LoadLibraryW", SetLastError = true)]
        internal static extern IntPtr LoadLibraryW(string moduleName);

        [DllImport("kernel32.dll")]
        internal static extern uint GetCurrentThreadId();

        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetProcessWindowStation();

        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetThreadDesktop(uint threadId);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetUserObjectInformationW(
            IntPtr userObject, int informationClass, IntPtr information,
            uint length, out uint needed);
    }
}