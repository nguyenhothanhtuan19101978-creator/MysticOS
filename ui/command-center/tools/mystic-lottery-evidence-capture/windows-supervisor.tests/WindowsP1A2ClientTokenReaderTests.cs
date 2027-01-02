using System.Runtime.InteropServices;
using MysticOS.WindowsSupervisor;

internal static class WindowsP1A2ClientTokenReaderTests
{
    private const string AccountSid = "S-1-5-21-100-200-300-1002";
    private const string SupervisorSid = "S-1-5-80-100-200-300-400-500";
    private const uint Enabled = WindowsP1A2BrokerIdentityPolicy.GroupEnabled;

    internal static int Run()
    {
        var failures = 0;
        failures += Case("native-reader-success-and-dispose-once", () =>
        {
            var api = new FakeNativeApi();
            var snapshot = new WindowsP1A2ClientTokenReader(api).ReadCurrentClientToken();
            return snapshot.TokenUserSid == AccountSid &&
                snapshot.TokenGroups.Count == 1 &&
                snapshot.TokenGroups[0].Sid == SupervisorSid &&
                snapshot.TokenGroups[0].Attributes == Enabled &&
                api.CloseCount == 1 &&
                api.OpenAccess == 0x0008 &&
                api.OpenAsSelf;
        });
        failures += Case("native-reader-open-failure-no-fallback", () =>
        {
            var api = new FakeNativeApi { FailOpen = true };
            try { _ = new WindowsP1A2ClientTokenReader(api).ReadCurrentClientToken(); return false; }
            catch (System.ComponentModel.Win32Exception) { return api.CloseCount == 0; }
        });
        failures += Case("native-reader-rejects-primary-token", () =>
        {
            var api = new FakeNativeApi { TokenType = 1 };
            try { _ = new WindowsP1A2ClientTokenReader(api).ReadCurrentClientToken(); return false; }
            catch (InvalidDataException error)
            {
                return error.Message == "CLIENT_TOKEN_NOT_IMPERSONATION" && api.CloseCount == 1;
            }
        });
        failures += Case("native-reader-rejects-identification-level", () =>
        {
            var api = new FakeNativeApi { ImpersonationLevel = 1 };
            try { _ = new WindowsP1A2ClientTokenReader(api).ReadCurrentClientToken(); return false; }
            catch (InvalidDataException error)
            {
                return error.Message == "CLIENT_TOKEN_IMPERSONATION_LEVEL_INSUFFICIENT" && api.CloseCount == 1;
            }
        });
        failures += Case("native-reader-query-failure-disposes-token", () =>
        {
            var api = new FakeNativeApi { FailInformationClass = 2 };
            try { _ = new WindowsP1A2ClientTokenReader(api).ReadCurrentClientToken(); return false; }
            catch (System.ComponentModel.Win32Exception) { return api.CloseCount == 1; }
        });
        failures += Case("native-reader-invalid-sid-rejected", () =>
        {
            var api = new FakeNativeApi { SidValid = false };
            try { _ = new WindowsP1A2ClientTokenReader(api).ReadCurrentClientToken(); return false; }
            catch (FormatException error)
            {
                return error.Message == "TOKEN_SID_NATIVE_VALIDATION_FAILED" && api.CloseCount == 1;
            }
        });
        Console.WriteLine(failures == 0
            ? "P1A2_NATIVE_TOKEN_READER_SEAM_TESTS=PASS"
            : $"P1A2_NATIVE_TOKEN_READER_SEAM_TESTS=FAIL:{failures}");
        return failures;
    }

    private static int Case(string name, Func<bool> assertion)
    {
        try
        {
            var passed = assertion();
            Console.WriteLine($"TEST {name}={(passed ? "PASS" : "FAIL")}");
            return passed ? 0 : 1;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine($"TEST {name}=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
    }

    private sealed class FakeNativeApi : IWindowsP1A2TokenNativeApi
    {
        private readonly byte[] userSid = EncodeSid(AccountSid);
        private readonly byte[] groupSid = EncodeSid(SupervisorSid);
        private readonly List<(long Start, long End)> sidRanges = [];

        internal bool FailOpen { get; init; }
        internal int FailInformationClass { get; init; }
        internal int TokenType { get; init; } = 2;
        internal int ImpersonationLevel { get; init; } = 2;
        internal bool SidValid { get; init; } = true;
        internal int CloseCount { get; private set; }
        internal uint OpenAccess { get; private set; }
        internal bool OpenAsSelf { get; private set; }

        public IntPtr GetCurrentThread() => new(0x1234);

        public bool OpenThreadToken(
            IntPtr threadHandle, uint desiredAccess, bool openAsSelf,
            out IntPtr tokenHandle, out int lastError)
        {
            OpenAccess = desiredAccess;
            OpenAsSelf = openAsSelf;
            tokenHandle = FailOpen ? IntPtr.Zero : new IntPtr(0x5678);
            lastError = FailOpen ? 1008 : 0;
            return !FailOpen;
        }

        public bool GetTokenInformation(
            IntPtr tokenHandle, int informationClass, IntPtr buffer, int bufferLength,
            out int returnLength, out int lastError)
        {
            returnLength = informationClass switch
            {
                8 or 9 => sizeof(int),
                1 => 16 + userSid.Length,
                2 => 24 + groupSid.Length,
                _ => 0
            };
            if (buffer == IntPtr.Zero)
            {
                lastError = 122;
                return false;
            }
            if (informationClass == FailInformationClass)
            {
                lastError = 5;
                returnLength = 0;
                return false;
            }
            if (bufferLength < returnLength)
            {
                lastError = 122;
                return false;
            }

            if (informationClass == 8)
                Marshal.WriteInt32(buffer, TokenType);
            else if (informationClass == 9)
                Marshal.WriteInt32(buffer, ImpersonationLevel);
            else if (informationClass == 1)
            {
                Marshal.WriteIntPtr(buffer, IntPtr.Add(buffer, 16));
                Marshal.WriteInt32(buffer, IntPtr.Size, 0);
                Marshal.Copy(userSid, 0, IntPtr.Add(buffer, 16), userSid.Length);
                sidRanges.Add((buffer.ToInt64() + 16, buffer.ToInt64() + 16 + userSid.Length));
            }
            else if (informationClass == 2)
            {
                Marshal.WriteInt32(buffer, 1);
                Marshal.WriteIntPtr(buffer, 8, IntPtr.Add(buffer, 24));
                Marshal.WriteInt32(buffer, 8 + IntPtr.Size, unchecked((int)Enabled));
                Marshal.Copy(groupSid, 0, IntPtr.Add(buffer, 24), groupSid.Length);
                sidRanges.Add((buffer.ToInt64() + 24, buffer.ToInt64() + 24 + groupSid.Length));
            }
            lastError = 0;
            returnLength = informationClass switch
            {
                8 or 9 => sizeof(int),
                1 => 16 + userSid.Length,
                2 => 24 + groupSid.Length,
                _ => 0
            };
            return true;
        }

        public bool IsValidSid(IntPtr sid)
        {
            var address = sid.ToInt64();
            return SidValid && sidRanges.Any(range => address >= range.Start && address + 8 <= range.End);
        }

        public uint GetLengthSid(IntPtr sid)
        {
            var count = Marshal.ReadByte(sid, 1);
            return (uint)(8 + count * sizeof(uint));
        }

        public bool CloseHandle(IntPtr handle)
        {
            CloseCount++;
            return true;
        }

        private static byte[] EncodeSid(string sid)
        {
            var parts = sid.Split('-');
            var authority = ulong.Parse(parts[2], System.Globalization.CultureInfo.InvariantCulture);
            var subAuthorities = parts.Skip(3).Select(value =>
                uint.Parse(value, System.Globalization.CultureInfo.InvariantCulture)).ToArray();
            var bytes = new byte[8 + subAuthorities.Length * sizeof(uint)];
            bytes[0] = byte.Parse(parts[1], System.Globalization.CultureInfo.InvariantCulture);
            bytes[1] = (byte)subAuthorities.Length;
            for (var index = 0; index < 6; index++)
                bytes[7 - index] = (byte)(authority >> (index * 8));
            for (var index = 0; index < subAuthorities.Length; index++)
                BitConverter.GetBytes(subAuthorities[index]).CopyTo(bytes, 8 + index * sizeof(uint));
            return bytes;
        }
    }
}
