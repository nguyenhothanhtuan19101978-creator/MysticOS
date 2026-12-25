using System.ComponentModel;
using System.Runtime.InteropServices;

namespace MysticOS.WindowsSupervisor;

internal sealed record WindowsWorkerLaunchPreflightResult(
    IReadOnlyList<string> MissingPrivileges, bool HasSeImpersonatePrivilege, bool IsSeImpersonatePrivilegeEnabled)
{
    public bool IsAllowed => MissingPrivileges.Count == 0;
    public string ErrorCode => (IsAllowed
        ? "SUPERVISOR_TOKEN_REQUIRED_PRIVILEGES_PRESENT"
        : "SUPERVISOR_TOKEN_REQUIRED_PRIVILEGE_MISSING:" + string.Join(",", MissingPrivileges)) +
        ";SeImpersonatePrivilege=" + (HasSeImpersonatePrivilege
            ? (IsSeImpersonatePrivilegeEnabled ? "enabled" : "disabled")
            : "missing");
}

internal static class WindowsWorkerLaunchPreflight
{
    private static readonly string[] Required =
    [
        "SeIncreaseQuotaPrivilege",
        "SeAssignPrimaryTokenPrivilege"
    ];

    private static readonly string[] Observed =
    [
        .. Required,
        "SeImpersonatePrivilege"
    ];

    internal static WindowsWorkerLaunchPreflightResult Evaluate(
        IEnumerable<string> present, bool seImpersonatePrivilegeEnabled = false)
    {
        var set = new HashSet<string>(present, StringComparer.OrdinalIgnoreCase);
        return new WindowsWorkerLaunchPreflightResult(
            Required.Where(name => !set.Contains(name)).ToArray(),
            set.Contains("SeImpersonatePrivilege"),
            set.Contains("SeImpersonatePrivilege") && seImpersonatePrivilegeEnabled);
    }

    internal static WindowsWorkerLaunchPreflightResult InspectCurrentProcessToken()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("Windows token inspection requires Windows.");

        if (!Native.OpenProcessToken(Native.GetCurrentProcess(), 0x0008, out var token))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "OpenProcessToken failed.");

        IntPtr buffer = IntPtr.Zero;
        try
        {
            _ = Native.GetTokenInformation(token, 3, IntPtr.Zero, 0, out var requiredLength);
            var error = Marshal.GetLastWin32Error();
            if (requiredLength <= 0 || error != 122)
                throw new Win32Exception(error, "TokenPrivileges size query failed.");

            buffer = Marshal.AllocHGlobal(requiredLength);
            if (!Native.GetTokenInformation(token, 3, buffer, requiredLength, out _))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "TokenPrivileges query failed.");

            var count = Marshal.ReadInt32(buffer);
            var entrySize = Marshal.SizeOf<Native.LuidAndAttributes>();
            var present = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var seImpersonatePrivilegeEnabled = false;

            foreach (var name in Observed)
            {
                if (!Native.LookupPrivilegeValueW(null, name, out var expected))
                    throw new Win32Exception(Marshal.GetLastWin32Error(), $"LookupPrivilegeValue failed for {name}.");

                for (var index = 0; index < count; index++)
                {
                    var offset = IntPtr.Add(buffer, sizeof(uint) + index * entrySize);
                    var entry = Marshal.PtrToStructure<Native.LuidAndAttributes>(offset);
                    if (entry.Luid.LowPart == expected.LowPart &&
                        entry.Luid.HighPart == expected.HighPart)
                    {
                        present.Add(name);
                        if (StringComparer.OrdinalIgnoreCase.Equals(name, "SeImpersonatePrivilege"))
                            seImpersonatePrivilegeEnabled = (entry.Attributes & 0x00000002) != 0;
                        break;
                    }
                }
            }

            return Evaluate(present, seImpersonatePrivilegeEnabled);
        }
        finally
        {
            if (buffer != IntPtr.Zero) Marshal.FreeHGlobal(buffer);
            Native.CloseHandle(token);
        }
    }

    internal static int RunSmoke()
    {
        var all = Evaluate(Required);
        var missingQuota = Evaluate(["SeAssignPrimaryTokenPrivilege"]);
        var missingAssign = Evaluate(["SeIncreaseQuotaPrivilege"]);
        var missingBoth = Evaluate([]);

        if (!all.IsAllowed ||
            missingQuota.MissingPrivileges.SingleOrDefault() != "SeIncreaseQuotaPrivilege" ||
            missingAssign.MissingPrivileges.SingleOrDefault() != "SeAssignPrimaryTokenPrivilege" ||
            missingBoth.MissingPrivileges.Count != 2)
        {
            Console.Error.WriteLine("WORKER_PREFLIGHT_SMOKE=FAIL");
            return 1;
        }

        Console.WriteLine("WORKER_PREFLIGHT_ALL_PRESENT=PASS");
        Console.WriteLine("WORKER_PREFLIGHT_MISSING_QUOTA=PASS");
        Console.WriteLine("WORKER_PREFLIGHT_MISSING_ASSIGN_PRIMARY=PASS");
        Console.WriteLine("WORKER_PREFLIGHT_MISSING_BOTH=PASS");
        return 0;
    }

    private static class Native
    {
        [StructLayout(LayoutKind.Sequential)]
        internal struct Luid
        {
            public uint LowPart;
            public int HighPart;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct LuidAndAttributes
        {
            public Luid Luid;
            public uint Attributes;
        }

        [DllImport("kernel32.dll")]
        internal static extern IntPtr GetCurrentProcess();

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CloseHandle(IntPtr handle);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool OpenProcessToken(
            IntPtr processHandle, uint desiredAccess, out IntPtr tokenHandle);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetTokenInformation(
            IntPtr tokenHandle, int tokenInformationClass, IntPtr tokenInformation,
            int tokenInformationLength, out int returnLength);

        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool LookupPrivilegeValueW(
            string? systemName, string name, out Luid luid);
    }
}