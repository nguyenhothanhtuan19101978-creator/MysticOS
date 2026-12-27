using System.Buffers.Binary;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsTrustAclPolicy
{
    private static readonly SecurityIdentifier LocalSystem =
        new(WellKnownSidType.LocalSystemSid, null);
    private static readonly SecurityIdentifier Administrators =
        new(WellKnownSidType.BuiltinAdministratorsSid, null);
    private const string SupervisorServiceName = "MysticOSSupervisor";
    private const string ExpectedSupervisorServiceSid =
        "S-1-5-80-1981394911-4285399649-182206739-3858481678-1332187504";
    private static readonly SecurityIdentifier SupervisorService =
        CreateServiceSid(SupervisorServiceName);

    internal static void ValidateDirectory(string path)
    {
        var security = new DirectoryInfo(path).GetAccessControl(
            AccessControlSections.Owner | AccessControlSections.Access);
        Validate(security, FileSystemRights.ReadAndExecute);
    }

    internal static void ValidateFile(string path)
    {
        var security = new FileInfo(path).GetAccessControl(
            AccessControlSections.Owner | AccessControlSections.Access);
        Validate(security, FileSystemRights.Read);
    }


    internal static int RunSmoke()
    {
        var expectedServiceSid = new SecurityIdentifier(ExpectedSupervisorServiceSid);
        if (!SupervisorService.Equals(expectedServiceSid) ||
            !CreateServiceSid(SupervisorServiceName.ToLowerInvariant()).Equals(expectedServiceSid))
            throw new InvalidOperationException("Supervisor service SID derivation did not match the canonical SID.");
        Console.WriteLine("WINDOWS_TRUST_SERVICE_SID_DERIVATION=PASS");

        var directory = CreateDescriptor(FileSystemRights.ReadAndExecute);
        Validate(directory, FileSystemRights.ReadAndExecute);
        Console.WriteLine("WINDOWS_TRUST_DIRECTORY_ACL_POSITIVE=PASS");

        var file = CreateDescriptor(FileSystemRights.Read);
        Validate(file, FileSystemRights.Read);
        Console.WriteLine("WINDOWS_TRUST_FILE_ACL_POSITIVE=PASS");

        var missingPrincipal = new DirectorySecurity();
        missingPrincipal.SetAccessRuleProtection(true, false);
        missingPrincipal.SetOwner(LocalSystem);
        missingPrincipal.AddAccessRule(new FileSystemAccessRule(
            LocalSystem, FileSystemRights.FullControl, AccessControlType.Allow));
        ExpectRejected(() => Validate(missingPrincipal, FileSystemRights.ReadAndExecute));
        Console.WriteLine("WINDOWS_TRUST_ACL_MISSING_PRINCIPAL_REJECTION=PASS");

        var inherited = CreateDescriptor(FileSystemRights.ReadAndExecute);
        inherited.SetAccessRuleProtection(false, true);
        ExpectRejected(() => Validate(inherited, FileSystemRights.ReadAndExecute));
        Console.WriteLine("WINDOWS_TRUST_ACL_INHERITANCE_REJECTION=PASS");
        return 0;
    }

    internal static SecurityIdentifier CreateServiceSid(string serviceName)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(serviceName);
        var serviceNameBytes = Encoding.Unicode.GetBytes(serviceName.ToUpperInvariant());
        var hash = SHA1.HashData(serviceNameBytes);
        var subAuthorities = new uint[5];
        for (var index = 0; index < subAuthorities.Length; index++)
            subAuthorities[index] = BinaryPrimitives.ReadUInt32LittleEndian(
                hash.AsSpan(index * sizeof(uint), sizeof(uint)));

        var sid = $"S-1-5-80-{string.Join("-", subAuthorities)}";
        return new SecurityIdentifier(sid);
    }

    private static FileSystemSecurity CreateDescriptor(FileSystemRights serviceRights)
    {
        var security = new DirectorySecurity();
        security.SetAccessRuleProtection(true, false);
        security.SetOwner(LocalSystem);
        security.AddAccessRule(new FileSystemAccessRule(
            LocalSystem, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            Administrators, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            SupervisorService, serviceRights, AccessControlType.Allow));
        return security;
    }

    private static void ExpectRejected(Action action)
    {
        try
        {
            action();
        }
        catch (UnauthorizedAccessException)
        {
            return;
        }

        throw new InvalidOperationException("An invalid trust ACL was accepted.");
    }

    private static void Validate(FileSystemSecurity security, FileSystemRights serviceRights)
    {
        if (!security.AreAccessRulesProtected)
            throw new UnauthorizedAccessException("Trust ACL must be protected from inheritance.");

        var owner = security.GetOwner(typeof(SecurityIdentifier)) as SecurityIdentifier;
        if (owner is null || (!owner.Equals(LocalSystem) && !owner.Equals(Administrators)))
            throw new UnauthorizedAccessException("Trust owner must be SYSTEM or BUILTIN\\Administrators.");

        var rules = security.GetAccessRules(true, true, typeof(SecurityIdentifier));
        if (rules.Count != 3)
            throw new UnauthorizedAccessException("Trust ACL contains unexpected or missing access rules.");

        var seenSystem = false;
        var seenAdministrators = false;
        var seenSupervisor = false;
        foreach (AuthorizationRule rule in rules)
        {
            if (rule is not FileSystemAccessRule access ||
                access.AccessControlType != AccessControlType.Allow ||
                access.IsInherited ||
                access.InheritanceFlags != InheritanceFlags.None ||
                access.PropagationFlags != PropagationFlags.None)
                throw new UnauthorizedAccessException("Trust ACL contains a deny, inherited, or non-canonical rule.");

            var sid = access.IdentityReference as SecurityIdentifier
                ?? throw new UnauthorizedAccessException("Trust ACL identity could not be resolved to a SID.");
            // FileSystemAccessRule adds Synchronize to every Allow ACE access mask.
            var expectedRights = (sid.Equals(SupervisorService)
                ? serviceRights
                : FileSystemRights.FullControl) | FileSystemRights.Synchronize;
            if (access.FileSystemRights != expectedRights)
                throw new UnauthorizedAccessException("Trust ACL grants an unexpected permission.");

            if (sid.Equals(LocalSystem) && !seenSystem)
                seenSystem = true;
            else if (sid.Equals(Administrators) && !seenAdministrators)
                seenAdministrators = true;
            else if (sid.Equals(SupervisorService) && !seenSupervisor)
                seenSupervisor = true;
            else
                throw new UnauthorizedAccessException("Trust ACL contains an unknown or duplicate principal.");
        }

        if (!seenSystem || !seenAdministrators || !seenSupervisor)
            throw new UnauthorizedAccessException("Trust ACL is missing a required principal.");
    }
}
