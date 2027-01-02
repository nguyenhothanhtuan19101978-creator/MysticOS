using MysticOS.WindowsSupervisor;

internal static class Program
{
    private const string AccountSid = "S-1-5-21-100-200-300-1002";
    private const string OtherAccountSid = "S-1-5-21-100-200-300-1003";
    private const string SupervisorSid = "S-1-5-80-100-200-300-400-500";
    private const uint Enabled = WindowsP1A2BrokerIdentityPolicy.GroupEnabled;
    private const uint DenyOnly = WindowsP1A2BrokerIdentityPolicy.GroupUseForDenyOnly;

    private static int Main()
    {
        var failures = 0;
        failures += RunCase("positive", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled)], true, "ACCEPTED");
        failures += RunCase("wrong-token-user", OtherAccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled)], false, "TOKEN_USER_MISMATCH");
        failures += RunCase("missing-service-group", AccountSid, AccountSid, SupervisorSid,
            [new("S-1-5-32-545", Enabled)], false, "SUPERVISOR_SERVICE_SID_MISSING");
        failures += RunCase("disabled-service-group", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, 0)], false, "SUPERVISOR_SERVICE_SID_DISABLED");
        failures += RunCase("deny-only-service-group", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled | DenyOnly)], false, "SUPERVISOR_SERVICE_SID_DENY_ONLY");
        failures += RunCase("wrong-service-group", AccountSid, AccountSid, SupervisorSid,
            [new("S-1-5-80-100-200-300-400-501", Enabled)], false,
            "SUPERVISOR_SERVICE_SID_MISSING");
        failures += RunCase("duplicate-service-group", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled), new(SupervisorSid, Enabled)], false,
            "SUPERVISOR_SERVICE_SID_DUPLICATED");
        failures += RunCase("conflicting-duplicate", AccountSid, AccountSid, SupervisorSid,
            [new(SupervisorSid, Enabled), new(SupervisorSid, DenyOnly)], false,
            "SUPERVISOR_SERVICE_SID_DUPLICATED");
        failures += RunCase("malformed-group-sid", AccountSid, AccountSid, SupervisorSid,
            [new("S-1-5-not-a-sid", Enabled)], false, "TOKEN_GROUP_SID_INVALID");
        failures += RunCase("malformed-account-sid", AccountSid, "S-1-5-01", SupervisorSid,
            [new(SupervisorSid, Enabled)], false, "IDENTITY_INPUT_INVALID");
        failures += RunCase("null-group-list", AccountSid, AccountSid, SupervisorSid,
            null, false, "IDENTITY_INPUT_INVALID");

        Console.WriteLine(failures == 0
            ? "P1A2_BROKER_IDENTITY_POLICY_TESTS=PASS"
            : $"P1A2_BROKER_IDENTITY_POLICY_TESTS=FAIL:{failures}");
        return failures == 0 ? 0 : 1;
    }

    private static int RunCase(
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
        Console.WriteLine($"TEST {name}={(passed ? "PASS" : "FAIL")}");
        if (!passed)
            Console.Error.WriteLine(
                $"EXPECTED allowed={expectedAllowed} code={expectedFailureCode}; " +
                $"ACTUAL allowed={result.IsAllowed} code={result.FailureCode}");
        return passed ? 0 : 1;
    }
}
