using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Principal;
if (!OperatingSystem.IsWindows())
{
    Console.Error.WriteLine("LSA_ACCOUNT_RIGHTS_PROBE=UNSUPPORTED_PLATFORM");
    return 3;
}

if (args.Length != 1 || !SecurityIdentifier.TryParse(args[0], out var sid))
{
    Console.Error.WriteLine("Usage: P1A2.AccountRightsReadProbe.exe <account-sid>");
    return 2;
}

IntPtr policyHandle = IntPtr.Zero;
IntPtr rightsBuffer = IntPtr.Zero;
IntPtr sidBuffer = IntPtr.Zero;

try
{
    var attributes = new LsaObjectAttributes
    {
        Length = Marshal.SizeOf<LsaObjectAttributes>()
    };

    var status = LsaNative.LsaOpenPolicy(
        IntPtr.Zero,
        ref attributes,
        0x00000800,
        out policyHandle);

    if (status != 0x00000000)
        return ReportNativeFailure("LSA_OPEN_POLICY", status);

    var sidBytes = new byte[sid.BinaryLength];
    sid.GetBinaryForm(sidBytes, 0);
    sidBuffer = Marshal.AllocHGlobal(sidBytes.Length);
    Marshal.Copy(sidBytes, 0, sidBuffer, sidBytes.Length);

    status = LsaNative.LsaEnumerateAccountRights(
        policyHandle,
        sidBuffer,
        out rightsBuffer,
        out var count);

    if (status == 0xC0000034)
    {
        Console.WriteLine("LSA_ACCOUNT_RIGHTS_QUERY=PASS");
        Console.WriteLine("ACCOUNT_RIGHTS=NONE");
        Console.WriteLine("SE_BATCH_LOGON_RIGHT=ABSENT");
        return 10;
    }

    if (status != StatusSuccess)
        return ReportNativeFailure("LSA_ENUMERATE_ACCOUNT_RIGHTS", status);

    var rights = new List<string>((int)count);
    var entrySize = Marshal.SizeOf<LsaUnicodeString>();

    for (var index = 0; index < count; index++)
    {
        var entryPointer = IntPtr.Add(rightsBuffer, checked((int)index * entrySize));
        var entry = Marshal.PtrToStructure<LsaUnicodeString>(entryPointer);

        if (entry.Length == 0)
        {
            rights.Add(string.Empty);
            continue;
        }

        if (entry.Buffer == IntPtr.Zero || (entry.Length & 1) != 0)
            throw new InvalidOperationException("LSA returned an invalid Unicode string.");

        rights.Add(Marshal.PtrToStringUni(entry.Buffer, entry.Length / 2) ?? string.Empty);
    }

    foreach (var right in rights.OrderBy(value => value, StringComparer.Ordinal))
        Console.WriteLine($"ACCOUNT_RIGHT={right}");

    var hasBatchLogon = rights.Contains("SeBatchLogonRight", StringComparer.Ordinal);
    Console.WriteLine("LSA_ACCOUNT_RIGHTS_QUERY=PASS");
    Console.WriteLine($"SE_BATCH_LOGON_RIGHT={(hasBatchLogon ? "PRESENT" : "ABSENT")}");
    return hasBatchLogon ? 0 : 10;
}
catch (Exception error)
{
    Console.Error.WriteLine($"LSA_ACCOUNT_RIGHTS_PROBE=FAIL;TYPE={error.GetType().Name};MESSAGE={error.Message}");
    return 1;
}
finally
{
    if (rightsBuffer != IntPtr.Zero)
        _ = LsaNative.LsaFreeMemory(rightsBuffer);

    if (sidBuffer != IntPtr.Zero)
        Marshal.FreeHGlobal(sidBuffer);

    if (policyHandle != IntPtr.Zero)
        _ = LsaNative.LsaClose(policyHandle);
}

static int ReportNativeFailure(string operation, uint status)
{
    var win32Error = LsaNative.LsaNtStatusToWinError(status);
    var message = new Win32Exception(unchecked((int)win32Error)).Message;
    Console.Error.WriteLine(
        $"{operation}=FAIL;NTSTATUS=0x{status:X8};WIN32={win32Error};MESSAGE={message}");
    return 1;
}

[StructLayout(LayoutKind.Sequential)]
internal struct LsaUnicodeString
{
    public ushort Length;
    public ushort MaximumLength;
    public IntPtr Buffer;
}

[StructLayout(LayoutKind.Sequential)]
internal struct LsaObjectAttributes
{
    public uint Length;
    public IntPtr RootDirectory;
    public IntPtr ObjectName;
    public uint Attributes;
    public IntPtr SecurityDescriptor;
    public IntPtr SecurityQualityOfService;
}

internal static class LsaNative
{
    private const uint StatusSuccess = 0x00000000;
    private const uint StatusObjectNameNotFound = 0xC0000034;
    private const uint PolicyLookupNames = 0x00000800;

    [DllImport("advapi32.dll", EntryPoint = "LsaOpenPolicy")]
    internal static extern uint LsaOpenPolicy(
        IntPtr systemName,
        ref LsaObjectAttributes objectAttributes,
        uint desiredAccess,
        out IntPtr policyHandle);

    [DllImport("advapi32.dll", EntryPoint = "LsaEnumerateAccountRights")]
    internal static extern uint LsaEnumerateAccountRights(
        IntPtr policyHandle,
        IntPtr accountSid,
        out IntPtr userRights,
        out uint countOfRights);

    [DllImport("advapi32.dll", EntryPoint = "LsaFreeMemory")]
    internal static extern uint LsaFreeMemory(IntPtr buffer);

    [DllImport("advapi32.dll", EntryPoint = "LsaClose")]
    internal static extern uint LsaClose(IntPtr objectHandle);

    [DllImport("advapi32.dll", EntryPoint = "LsaNtStatusToWinError")]
    internal static extern uint LsaNtStatusToWinError(uint status);
}

using static LsaNative;
