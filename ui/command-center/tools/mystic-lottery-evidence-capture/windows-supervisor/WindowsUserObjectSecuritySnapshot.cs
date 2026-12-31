using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Principal;

namespace MysticOS.WindowsSupervisor;

internal sealed record WindowsUserObjectSecuritySnapshot(
    string ObjectKind,
    string Name,
    string Type,
    string UserSid,
    string OwnerSid,
    string GroupSid,
    string SecurityDescriptorSddl,
    ushort SecurityDescriptorControl,
    uint SecurityDescriptorRevision);

internal sealed record WindowsWindowStationDesktopSnapshot(
    WindowsUserObjectSecuritySnapshot WindowStation,
    WindowsUserObjectSecuritySnapshot Desktop)
{
    internal bool IsInvariantWith(WindowsWindowStationDesktopSnapshot other)
    {
        ArgumentNullException.ThrowIfNull(other);
        return WindowStation == other.WindowStation && Desktop == other.Desktop;
    }

    internal string GetDesktopPath()
    {
        if (!StringComparer.Ordinal.Equals(WindowStation.Type, "WindowStation") ||
            !StringComparer.Ordinal.Equals(Desktop.Type, "Desktop"))
            throw new InvalidDataException("USER32_STAGE1_OBJECT_TYPES_INVALID");
        return WindowStation.Name + "\\" + Desktop.Name;
    }

    internal static WindowsWindowStationDesktopSnapshot CaptureCurrent() =>
        CaptureForThread(Native.GetCurrentThreadId());

    internal static WindowsWindowStationDesktopSnapshot CaptureForThread(uint threadId)
    {
        EnsureWindows();
        if (threadId == 0)
            throw new ArgumentOutOfRangeException(nameof(threadId));

        var station = Native.GetProcessWindowStation();
        if (station == IntPtr.Zero)
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "USER32_STAGE1_WINDOW_STATION_HANDLE_UNAVAILABLE");

        var desktop = Native.GetThreadDesktop(threadId);
        if (desktop == IntPtr.Zero)
        {
            var error = Marshal.GetLastWin32Error();
            throw new Win32Exception(error,
                $"USER32_STAGE1_DESKTOP_HANDLE_UNAVAILABLE;THREAD_ID={threadId};WIN32_ERROR={error}");
        }

        return new WindowsWindowStationDesktopSnapshot(
            Capture(station, "WindowStation"),
            Capture(desktop, "Desktop"));
    }

    private static WindowsUserObjectSecuritySnapshot Capture(IntPtr userObject, string objectKind)
    {
        var name = ReadString(userObject, UserObjectName, objectKind + "_NAME");
        var type = ReadString(userObject, UserObjectType, objectKind + "_TYPE");
        var userSid = ReadUserSid(userObject, objectKind);
        var security = ReadSecurityDescriptor(userObject, objectKind);

        return new WindowsUserObjectSecuritySnapshot(
            objectKind,
            name,
            type,
            userSid,
            security.OwnerSid,
            security.GroupSid,
            security.Sddl,
            security.Control,
            security.Revision);
    }

    private static string ReadString(IntPtr userObject, int informationClass, string field)
    {
        _ = Native.GetUserObjectInformationW(
            userObject, informationClass, IntPtr.Zero, 0, out var requiredLength);
        var sizeError = Marshal.GetLastWin32Error();
        if (requiredLength == 0 || requiredLength > MaximumUserObjectInformationBytes ||
            sizeError != ErrorInsufficientBuffer)
            throw new Win32Exception(sizeError, "USER32_STAGE1_" + field + "_SIZE_QUERY_FAILED");

        var buffer = Marshal.AllocHGlobal(checked((int)requiredLength));
        try
        {
            if (!Native.GetUserObjectInformationW(
                    userObject, informationClass, buffer, requiredLength, out var actualLength))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE1_" + field + "_QUERY_FAILED");
            if (actualLength == 0 || actualLength > requiredLength)
                throw new InvalidDataException("USER32_STAGE1_" + field + "_LENGTH_INVALID");
            return Marshal.PtrToStringUni(buffer)
                ?? throw new InvalidDataException("USER32_STAGE1_" + field + "_EMPTY");
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static string ReadUserSid(IntPtr userObject, string objectKind)
    {
        _ = Native.GetUserObjectInformationW(
            userObject, UserObjectUserSid, IntPtr.Zero, 0, out var requiredLength);
        var sizeError = Marshal.GetLastWin32Error();
        if (requiredLength == 0)
            throw new InvalidDataException(
                "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_USER_SID_NOT_ASSOCIATED");
        if (requiredLength > MaximumSidBytes || sizeError != ErrorInsufficientBuffer)
            throw new Win32Exception(sizeError,
                "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_USER_SID_SIZE_QUERY_FAILED");

        var buffer = Marshal.AllocHGlobal(checked((int)requiredLength));
        try
        {
            if (!Native.GetUserObjectInformationW(
                    userObject, UserObjectUserSid, buffer, requiredLength, out var actualLength))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_USER_SID_QUERY_FAILED");
            if (actualLength == 0 || actualLength > requiredLength)
                throw new InvalidDataException(
                    "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_USER_SID_LENGTH_INVALID");
            return new SecurityIdentifier(buffer).Value;
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static (string OwnerSid, string GroupSid, string Sddl, ushort Control, uint Revision)
        ReadSecurityDescriptor(IntPtr userObject, string objectKind)
    {
        var securityInformation = OwnerSecurityInformation |
            GroupSecurityInformation | DaclSecurityInformation;
        _ = Native.GetUserObjectSecurity(
            userObject, ref securityInformation, IntPtr.Zero, 0, out var requiredLength);
        var sizeError = Marshal.GetLastWin32Error();
        if (requiredLength == 0 || requiredLength > MaximumSecurityDescriptorBytes ||
            sizeError != ErrorInsufficientBuffer)
            throw new Win32Exception(sizeError,
                "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_SECURITY_SIZE_QUERY_FAILED");

        var descriptorBuffer = Marshal.AllocHGlobal(checked((int)requiredLength));
        try
        {
            securityInformation = OwnerSecurityInformation |
                GroupSecurityInformation | DaclSecurityInformation;
            if (!Native.GetUserObjectSecurity(
                    userObject, ref securityInformation, descriptorBuffer, requiredLength,
                    out var actualLength))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_SECURITY_QUERY_FAILED");
            if (actualLength == 0 || actualLength > requiredLength)
                throw new InvalidDataException(
                    "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_SECURITY_LENGTH_INVALID");

            if (!Native.GetSecurityDescriptorControl(
                    descriptorBuffer, out var control, out var revision))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE1_" + objectKind.ToUpperInvariant() + "_SECURITY_CONTROL_QUERY_FAILED");

            var descriptorBytes = new byte[checked((int)actualLength)];
            Marshal.Copy(descriptorBuffer, descriptorBytes, 0, descriptorBytes.Length);
            var descriptor = new RawSecurityDescriptor(descriptorBytes, 0);
            var sddl = descriptor.GetSddlForm(
                AccessControlSections.Owner | AccessControlSections.Group | AccessControlSections.Access);
            return (
                descriptor.Owner?.Value ?? throw new InvalidDataException("USER32_STAGE1_SECURITY_OWNER_MISSING"),
                descriptor.Group?.Value ?? throw new InvalidDataException("USER32_STAGE1_SECURITY_GROUP_MISSING"),
                sddl,
                control,
                revision);
        }
        finally
        {
            Marshal.FreeHGlobal(descriptorBuffer);
        }
    }

    private static void EnsureWindows()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("Window Station/Desktop snapshots require Windows.");
    }

    private const int ErrorInsufficientBuffer = 122;
    private const int MaximumSidBytes = 68;
    private const int MaximumUserObjectInformationBytes = 64 * 1024;
    private const int MaximumSecurityDescriptorBytes = 1024 * 1024;
    private const int UserObjectName = 2;
    private const int UserObjectType = 3;
    private const int UserObjectUserSid = 4;
    private const uint OwnerSecurityInformation = 0x00000001;
    private const uint GroupSecurityInformation = 0x00000002;
    private const uint DaclSecurityInformation = 0x00000004;

    private static class Native
    {
        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetProcessWindowStation();

        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetThreadDesktop(uint threadId);

        [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetUserObjectInformationW(
            IntPtr userObject, int informationClass, IntPtr information,
            uint length, out uint needed);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetUserObjectSecurity(
            IntPtr userObject, ref uint securityInformation, IntPtr securityDescriptor,
            uint length, out uint needed);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetSecurityDescriptorControl(
            IntPtr securityDescriptor, out ushort control, out uint revision);

        [DllImport("kernel32.dll")]
        internal static extern uint GetCurrentThreadId();
    }
}
