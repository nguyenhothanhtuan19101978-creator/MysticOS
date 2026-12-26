using System.Security.AccessControl;
using System.Security.Principal;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsTrustAclPolicy
{
    private static readonly SecurityIdentifier LocalSystem =
        new(WellKnownSidType.LocalSystemSid, null);
    private static readonly SecurityIdentifier Administrators =
        new(WellKnownSidType.BuiltinAdministratorsSid, null);
    private static readonly SecurityIdentifier SupervisorService =
        (SecurityIdentifier)new NTAccount(@"NT SERVICE\\MysticOSSupervisor")
            .Translate(typeof(SecurityIdentifier));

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
            var expectedRights = sid.Equals(SupervisorService)
                ? serviceRights
                : FileSystemRights.FullControl;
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
