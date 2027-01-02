using System.Globalization;

namespace MysticOS.WindowsSupervisor;

internal readonly record struct WindowsP1A2TokenGroup(string? Sid, uint Attributes);

internal readonly record struct WindowsP1A2IdentityPolicyResult(bool IsAllowed, string FailureCode);

/// <summary>
/// Pure admission policy for a named-pipe client's impersonation token.
/// This class deliberately performs no Windows API calls.
/// </summary>
internal static class WindowsP1A2BrokerIdentityPolicy
{
    internal const uint GroupEnabled = 0x00000004;
    internal const uint GroupUseForDenyOnly = 0x00000010;
    private const int MaximumGroupCount = 2048;

    internal static WindowsP1A2IdentityPolicyResult Evaluate(
        string? tokenUserSid,
        string? expectedAccountSid,
        string? supervisorServiceSid,
        IReadOnlyList<WindowsP1A2TokenGroup>? groups)
    {
        if (!IsCanonicalSid(tokenUserSid) ||
            !IsCanonicalSid(expectedAccountSid) ||
            !IsCanonicalSid(supervisorServiceSid) ||
            groups is null ||
            groups.Count is 0 or > MaximumGroupCount)
            return Reject("IDENTITY_INPUT_INVALID");

        if (!StringComparer.Ordinal.Equals(tokenUserSid, expectedAccountSid))
            return Reject("TOKEN_USER_MISMATCH");

        var matchingGroups = 0;
        uint matchingAttributes = 0;
        foreach (var group in groups)
        {
            if (!IsCanonicalSid(group.Sid))
                return Reject("TOKEN_GROUP_SID_INVALID");

            if (!StringComparer.Ordinal.Equals(group.Sid, supervisorServiceSid))
                continue;

            matchingGroups++;
            matchingAttributes = group.Attributes;
        }

        if (matchingGroups == 0)
            return Reject("SUPERVISOR_SERVICE_SID_MISSING");
        if (matchingGroups != 1)
            return Reject("SUPERVISOR_SERVICE_SID_DUPLICATED");
        if ((matchingAttributes & GroupEnabled) == 0)
            return Reject("SUPERVISOR_SERVICE_SID_DISABLED");
        if ((matchingAttributes & GroupUseForDenyOnly) != 0)
            return Reject("SUPERVISOR_SERVICE_SID_DENY_ONLY");

        return new WindowsP1A2IdentityPolicyResult(true, "ACCEPTED");
    }

    private static WindowsP1A2IdentityPolicyResult Reject(string failureCode) =>
        new(false, failureCode);

    private static bool IsCanonicalSid(string? value)
    {
        if (string.IsNullOrEmpty(value))
            return false;

        var parts = value.Split('-', StringSplitOptions.None);
        if (parts.Length is < 3 or > 18 || parts[0] != "S")
            return false;
        if (!TryParseCanonicalUnsigned(parts[1], byte.MaxValue, out var revision) ||
            revision != 1)
            return false;
        if (!TryParseCanonicalUnsigned(parts[2], 0x0000FFFFFFFFFFFFUL, out _))
            return false;

        for (var index = 3; index < parts.Length; index++)
        {
            if (!TryParseCanonicalUnsigned(parts[index], uint.MaxValue, out _))
                return false;
        }

        return true;
    }

    private static bool TryParseCanonicalUnsigned(
        string value,
        ulong maximum,
        out ulong parsed)
    {
        parsed = 0;
        return value.Length > 0 &&
            ulong.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out parsed) &&
            parsed <= maximum &&
            StringComparer.Ordinal.Equals(parsed.ToString(CultureInfo.InvariantCulture), value);
    }
}
