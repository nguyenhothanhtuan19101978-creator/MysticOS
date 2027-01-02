using System.Buffers.Binary;
using MysticOS.WindowsSupervisor;

internal static class Program
{
    private const string AccountSid = "S-1-5-21-100-200-300-1002";
    private const string OtherAccountSid = "S-1-5-21-100-200-300-1003";
    private const string SupervisorSid = "S-1-5-80-100-200-300-400-500";
    private const uint Enabled = WindowsP1A2BrokerIdentityPolicy.GroupEnabled;
    private const uint DenyOnly = WindowsP1A2BrokerIdentityPolicy.GroupUseForDenyOnly;
    private const ulong UserBufferAddress = 0x100000;
    private const ulong GroupsBufferAddress = 0x200000;

    private static int Main()
    {
        var failures = RunIdentityPolicyTests();
        failures += RunTokenBufferParserTests();
        failures += WindowsP1A2ClientTokenReaderTests.Run();
        Console.WriteLine(failures == 0
            ? "P1A2_BROKER_IDENTITY_POLICY_AND_TOKEN_PARSER_TESTS=PASS"
            : $"P1A2_BROKER_IDENTITY_POLICY_AND_TOKEN_PARSER_TESTS=FAIL:{failures}");
        return failures == 0 ? 0 : 1;
    }

    private static int RunIdentityPolicyTests()
    {
        var failures = 0;
        failures += RunPolicyCase("positive", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled)], true, "ACCEPTED");
        failures += RunPolicyCase("wrong-token-user", OtherAccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled)], false, "TOKEN_USER_MISMATCH");
        failures += RunPolicyCase("missing-service-group", AccountSid, AccountSid, SupervisorSid,
            [new("S-1-5-32-545", Enabled)], false, "SUPERVISOR_SERVICE_SID_MISSING");
        failures += RunPolicyCase("disabled-service-group", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, 0)], false, "SUPERVISOR_SERVICE_SID_DISABLED");
        failures += RunPolicyCase("deny-only-service-group", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled | DenyOnly)], false, "SUPERVISOR_SERVICE_SID_DENY_ONLY");
        failures += RunPolicyCase("wrong-service-group", AccountSid, AccountSid, SupervisorSid,
            [new("S-1-5-80-100-200-300-400-501", Enabled)], false,
            "SUPERVISOR_SERVICE_SID_MISSING");
        failures += RunPolicyCase("duplicate-service-group", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled), new(SupervisorSid, Enabled)], false,
            "SUPERVISOR_SERVICE_SID_DUPLICATED");
        failures += RunPolicyCase("conflicting-duplicate", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled), new(SupervisorSid, DenyOnly)], false,
            "SUPERVISOR_SERVICE_SID_DUPLICATED");
        failures += RunPolicyCase("malformed-group-sid", AccountSid, AccountSid, SupervisorSid,
            [new("S-1-5-not-a-sid", Enabled)], false, "TOKEN_GROUP_SID_INVALID");
        failures += RunPolicyCase("malformed-account-sid", AccountSid, "S-1-5-01", SupervisorSid,
            [new(SupervisorSid, Enabled)], false, "IDENTITY_INPUT_INVALID");
        failures += RunPolicyCase("null-group-list", AccountSid, AccountSid, SupervisorSid,
            null, false, "IDENTITY_INPUT_INVALID");
        return failures;
    }

    private static int RunTokenBufferParserTests()
    {
        var failures = 0;
        var user = BuildTokenUser(AccountSid, 8, UserBufferAddress);
        var groups = BuildTokenGroups(
            [(SupervisorSid, Enabled), ("S-1-5-32-545", 0x80000014)],
            8, GroupsBufferAddress);

        failures += RunParserCase("token-user-x64", () =>
            WindowsP1A2TokenBufferParser.ParseTokenUser(
                user, user.Length, UserBufferAddress, 8) == AccountSid);
        failures += RunParserCase("token-user-x86", () =>
        {
            var x86 = BuildTokenUser(AccountSid, 4, UserBufferAddress);
            return WindowsP1A2TokenBufferParser.ParseTokenUser(
                x86, x86.Length, UserBufferAddress, 4) == AccountSid;
        });
        failures += RunParserCase("token-groups-zero", () =>
        {
            var empty = BuildTokenGroups([], 8, GroupsBufferAddress);
            return WindowsP1A2TokenBufferParser.ParseTokenGroups(
                empty, empty.Length, GroupsBufferAddress, 8).Count == 0;
        });
        failures += RunParserCase("token-groups-one", () =>
            WindowsP1A2TokenBufferParser.ParseTokenGroups(
                groups, groups.Length, GroupsBufferAddress, 8).Count == 2);
        failures += RunParserCase("token-groups-multiple-and-attributes", () =>
        {
            var parsed = WindowsP1A2TokenBufferParser.ParseTokenGroups(
                groups, groups.Length, GroupsBufferAddress, 8);
            return parsed.Count == 2 &&
                parsed[0].Sid == SupervisorSid &&
                parsed[0].Attributes == Enabled &&
                parsed[1].Attributes == 0x80000014;
        });
        failures += RunParserCase("combined-snapshot", () =>
        {
            var snapshot = WindowsP1A2TokenBufferParser.Parse(
                user, user.Length, UserBufferAddress,
                groups, groups.Length, GroupsBufferAddress, 8);
            return snapshot.TokenUserSid == AccountSid && snapshot.TokenGroups.Count == 2;
        });
        failures += RunParserRejectCase("truncated-token-user", () =>
            WindowsP1A2TokenBufferParser.ParseTokenUser(
                new byte[15], 15, UserBufferAddress, 8), "TOKEN_USER_TRUNCATED");
        failures += RunParserRejectCase("truncated-group-count-header", () =>
            WindowsP1A2TokenBufferParser.ParseTokenGroups(
                new byte[3], 3, GroupsBufferAddress, 8), "TOKEN_GROUPS_HEADER_TRUNCATED");
        failures += RunParserRejectCase("truncated-group-entry-array", () =>
            WindowsP1A2TokenBufferParser.ParseTokenGroups(
                groups, 8, GroupsBufferAddress, 8), "TOKEN_GROUPS_ENTRIES_TRUNCATED");
        failures += RunParserRejectCase("returned-length-zero", () =>
            WindowsP1A2TokenBufferParser.ParseTokenUser(
                user, 0, UserBufferAddress, 8), "TOKEN_BUFFER_LENGTH_INVALID");
        failures += RunParserRejectCase("returned-length-negative", () =>
            WindowsP1A2TokenBufferParser.ParseTokenUser(
                user, -1, UserBufferAddress, 8), "TOKEN_BUFFER_LENGTH_INVALID");
        failures += RunParserRejectCase("returned-length-over-allocation", () =>
            WindowsP1A2TokenBufferParser.ParseTokenUser(
                user, user.Length + 1, UserBufferAddress, 8), "TOKEN_BUFFER_LENGTH_INVALID");
        failures += RunParserRejectCase("group-count-over-limit", () =>
        {
            var malformed = new byte[8];
            BinaryPrimitives.WriteUInt32LittleEndian(malformed, uint.MaxValue);
            return WindowsP1A2TokenBufferParser.ParseTokenGroups(
                malformed, malformed.Length, GroupsBufferAddress, 8);
        }, "TOKEN_GROUP_COUNT_EXCEEDED");
        failures += RunParserRejectCase("unsupported-pointer-size", () =>
            WindowsP1A2TokenBufferParser.ParseTokenUser(
                user, user.Length, UserBufferAddress, 16), "TOKEN_POINTER_SIZE_INVALID");
        failures += RunParserRejectCase("buffer-address-overflow", () =>
            WindowsP1A2TokenBufferParser.ParseTokenUser(
                user, user.Length, ulong.MaxValue - 1, 8), "TOKEN_BUFFER_LENGTH_INVALID");

        failures += RunMalformedGroupPointerCase("null-sid-pointer", 0,
            "TOKEN_SID_POINTER_BEFORE_BUFFER");
        failures += RunMalformedGroupPointerCase("sid-pointer-before-buffer", UserBufferAddress,
            "TOKEN_SID_POINTER_BEFORE_BUFFER", useUserBase: true);
        failures += RunMalformedGroupPointerCase("sid-pointer-beyond-buffer",
            GroupsBufferAddress + (ulong)groups.Length + 1, "TOKEN_SID_POINTER_OUT_OF_RANGE");
        failures += RunMalformedGroupPointerCase("sid-pointer-at-end",
            GroupsBufferAddress + (ulong)groups.Length, "TOKEN_SID_POINTER_OUT_OF_RANGE");
        failures += RunParserRejectCase("sid-header-truncated", () =>
        {
            var malformed = BuildSingleGroupWithSidBytes([1, 1, 0, 0], 8);
            return WindowsP1A2TokenBufferParser.ParseTokenGroups(
                malformed, malformed.Length, GroupsBufferAddress, 8);
        }, "TOKEN_SID_HEADER_TRUNCATED");
        failures += RunParserRejectCase("sid-body-truncated", () =>
        {
            var malformed = BuildSingleGroupWithSidBytes([1, 1, 0, 0, 0, 0, 0, 5], 8);
            return WindowsP1A2TokenBufferParser.ParseTokenGroups(
                malformed, malformed.Length, GroupsBufferAddress, 8);
        }, "TOKEN_SID_TRUNCATED");
        failures += RunParserRejectCase("invalid-sid-revision", () =>
        {
            var malformed = BuildSingleGroupWithSidBytes([2, 0, 0, 0, 0, 0, 0, 5], 8);
            return WindowsP1A2TokenBufferParser.ParseTokenGroups(
                malformed, malformed.Length, GroupsBufferAddress, 8);
        }, "TOKEN_SID_HEADER_INVALID");
        failures += RunParserRejectCase("valid-first-invalid-second-group", () =>
        {
            var malformed = BuildTokenGroups(
                [(SupervisorSid, Enabled), ("S-1-5-32-545", Enabled)],
                8, GroupsBufferAddress);
            WritePointer(malformed, 24, 8, GroupsBufferAddress + (ulong)malformed.Length + 4);
            return WindowsP1A2TokenBufferParser.ParseTokenGroups(
                malformed, malformed.Length, GroupsBufferAddress, 8);
        }, "TOKEN_SID_POINTER_OUT_OF_RANGE");
        return failures;
    }

    private static int RunMalformedGroupPointerCase(
        string name,
        ulong pointer,
        string expectedFailure,
        bool useUserBase = false)
    {
        var buffer = BuildTokenGroups([(SupervisorSid, Enabled)], 8, GroupsBufferAddress);
        WritePointer(buffer, 8, 8, pointer);
        var baseAddress = useUserBase ? GroupsBufferAddress + 1 : GroupsBufferAddress;
        return RunParserRejectCase(name, () =>
            WindowsP1A2TokenBufferParser.ParseTokenGroups(
                buffer, buffer.Length, baseAddress, 8), expectedFailure);
    }

    private static int RunPolicyCase(
        string name,
        string? tokenUserSid,
        string? expectedAccountSid,
        string? supervisorServiceSid,
        IReadOnlyList<WindowsP1A2TokenGroup>? groups,
        bool expectedAllowed,
        string expectedFailureCode)
    {
        var result = WindowsP1A2BrokerIdentityPolicy.Evaluate(
            tokenUserSid, expectedAccountSid, supervisorServiceSid, groups);
        var passed = result.IsAllowed == expectedAllowed &&
            StringComparer.Ordinal.Equals(result.FailureCode, expectedFailureCode);
        Console.WriteLine($"TEST policy-{name}={(passed ? "PASS" : "FAIL")}");
        if (passed)
            return 0;
        Console.Error.WriteLine(
            $"EXPECTED allowed={expectedAllowed} code={expectedFailureCode}; " +
            $"ACTUAL allowed={result.IsAllowed} code={result.FailureCode}");
        return 1;
    }

    private static int RunParserCase(string name, Func<bool> assertion)
    {
        try
        {
            var passed = assertion();
            Console.WriteLine($"TEST parser-{name}={(passed ? "PASS" : "FAIL")}");
            return passed ? 0 : 1;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine($"TEST parser-{name}=FAIL exception={exception.GetType().Name}:{exception.Message}");
            return 1;
        }
    }

    private static int RunParserRejectCase<T>(
        string name,
        Func<T> action,
        string expectedFailure)
    {
        try
        {
            _ = action();
            Console.WriteLine($"TEST parser-{name}=FAIL expected={expectedFailure}");
            return 1;
        }
        catch (FormatException exception)
        {
            var passed = StringComparer.Ordinal.Equals(exception.Message, expectedFailure);
            Console.WriteLine($"TEST parser-{name}={(passed ? "PASS" : "FAIL")}");
            if (!passed)
                Console.Error.WriteLine($"EXPECTED {expectedFailure}; ACTUAL {exception.Message}");
            return passed ? 0 : 1;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine($"TEST parser-{name}=FAIL unexpected={exception.GetType().Name}");
            return 1;
        }
    }

    private static byte[] BuildTokenUser(string sid, int pointerSize, ulong bufferAddress)
    {
        var stride = AlignUp(pointerSize + sizeof(uint), pointerSize);
        var sidBytes = EncodeSid(sid);
        var buffer = new byte[stride + sidBytes.Length];
        WritePointer(buffer, 0, pointerSize, bufferAddress + (ulong)stride);
        sidBytes.CopyTo(buffer, stride);
        return buffer;
    }

    private static byte[] BuildTokenGroups(
        IReadOnlyList<(string Sid, uint Attributes)> groups,
        int pointerSize,
        ulong bufferAddress)
    {
        var firstOffset = AlignUp(sizeof(uint), pointerSize);
        var stride = AlignUp(pointerSize + sizeof(uint), pointerSize);
        var sidBytes = groups.Select(group => EncodeSid(group.Sid)).ToArray();
        var sidBytesLength = sidBytes.Sum(bytes => bytes.Length);
        var buffer = new byte[firstOffset + groups.Count * stride + sidBytesLength];
        BinaryPrimitives.WriteUInt32LittleEndian(buffer, (uint)groups.Count);
        var sidOffset = firstOffset + groups.Count * stride;
        for (var index = 0; index < groups.Count; index++)
        {
            var entryOffset = firstOffset + index * stride;
            WritePointer(buffer, entryOffset, pointerSize, bufferAddress + (ulong)sidOffset);
            BinaryPrimitives.WriteUInt32LittleEndian(
                buffer.AsSpan(entryOffset + pointerSize, sizeof(uint)), groups[index].Attributes);
            sidBytes[index].CopyTo(buffer, sidOffset);
            sidOffset += sidBytes[index].Length;
        }
        return buffer;
    }

    private static byte[] BuildSingleGroupWithSidBytes(byte[] sidBytes, int pointerSize)
    {
        var firstOffset = AlignUp(sizeof(uint), pointerSize);
        var stride = AlignUp(pointerSize + sizeof(uint), pointerSize);
        var buffer = new byte[firstOffset + stride + sidBytes.Length];
        BinaryPrimitives.WriteUInt32LittleEndian(buffer, 1);
        WritePointer(buffer, firstOffset, pointerSize,
            GroupsBufferAddress + (ulong)(firstOffset + stride));
        BinaryPrimitives.WriteUInt32LittleEndian(
            buffer.AsSpan(firstOffset + pointerSize, sizeof(uint)), Enabled);
        sidBytes.CopyTo(buffer, firstOffset + stride);
        return buffer;
    }

    private static byte[] EncodeSid(string sid)
    {
        var parts = sid.Split('-');
        var revision = byte.Parse(parts[1], System.Globalization.CultureInfo.InvariantCulture);
        var authority = ulong.Parse(parts[2], System.Globalization.CultureInfo.InvariantCulture);
        var subAuthorities = parts.Skip(3)
            .Select(value => uint.Parse(value, System.Globalization.CultureInfo.InvariantCulture))
            .ToArray();
        var bytes = new byte[8 + subAuthorities.Length * sizeof(uint)];
        bytes[0] = revision;
        bytes[1] = (byte)subAuthorities.Length;
        for (var index = 0; index < 6; index++)
            bytes[7 - index] = (byte)(authority >> (index * 8));
        for (var index = 0; index < subAuthorities.Length; index++)
            BinaryPrimitives.WriteUInt32LittleEndian(
                bytes.AsSpan(8 + index * sizeof(uint), sizeof(uint)), subAuthorities[index]);
        return bytes;
    }

    private static void WritePointer(byte[] buffer, int offset, int pointerSize, ulong value)
    {
        if (pointerSize == 8)
            BinaryPrimitives.WriteUInt64LittleEndian(buffer.AsSpan(offset, 8), value);
        else
            BinaryPrimitives.WriteUInt32LittleEndian(buffer.AsSpan(offset, 4), checked((uint)value));
    }

    private static int AlignUp(int value, int alignment) =>
        checked((value + alignment - 1) / alignment * alignment);
}
