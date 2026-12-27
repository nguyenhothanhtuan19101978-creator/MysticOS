using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.Win32.SafeHandles;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// The native publication authority. Callers must authenticate the dedicated
/// publication pipe client before invoking this type.
/// </summary>
internal sealed class WindowsObjectPublicationPublisher
{
    private const int DefaultMaximumObjectBytes = 64 * 1024 * 1024;
    private const uint GenericWrite = 0x40000000;
    private const uint DeleteAccess = 0x00010000;
    private const uint WriteDacAccess = 0x00040000;
    private const uint CreateNew = 1;
    private const uint SeFileObject = 1;
    private const uint DaclSecurityInformation = 0x00000004;
    private const uint ProtectedDaclSecurityInformation = 0x80000000;
    private const uint FileAttributeNormal = 0x00000080;
    private const uint FileShareAll = 0x00000007;
    private const uint FileRenameInfo = 3;
    private const uint FileDispositionInfo = 4;
    private const string SupervisorServiceSid =
        "S-1-5-80-1981394911-4285399649-182206739-3858481678-1332187504";
    private static readonly Regex KeyPattern = new(
        "^sha256/([a-f0-9]{2})/([a-f0-9]{64})$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);
    private static readonly SecurityIdentifier LocalSystem =
        new(WellKnownSidType.LocalSystemSid, null);
    private static readonly SecurityIdentifier Administrators =
        new(WellKnownSidType.BuiltinAdministratorsSid, null);
    private static readonly SecurityIdentifier OwnerRights = new("S-1-3-4");
    private readonly string objectRoot;
    private readonly int maximumObjectBytes;
    private readonly SecurityIdentifier workerSid;
    private readonly SecurityIdentifier supervisorSid;
    private readonly bool allowSmokeDirectoryOwner;

    internal WindowsObjectPublicationPublisher(
        string objectRoot,
        int maximumObjectBytes = DefaultMaximumObjectBytes,
        SecurityIdentifier? workerSid = null,
        SecurityIdentifier? supervisorSid = null,
        bool allowSmokeDirectoryOwner = false)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(objectRoot);
        if (maximumObjectBytes < 1 || maximumObjectBytes > DefaultMaximumObjectBytes)
            throw new ArgumentOutOfRangeException(nameof(maximumObjectBytes));

        this.objectRoot = Path.TrimEndingDirectorySeparator(Path.GetFullPath(objectRoot));
        this.maximumObjectBytes = maximumObjectBytes;
        this.workerSid = workerSid ?? WindowsWorkerTokenProvider.ResolveWorkerSidForPublication();
        this.supervisorSid = supervisorSid ?? new SecurityIdentifier(SupervisorServiceSid);
        if (this.workerSid.Equals(this.supervisorSid))
            throw new InvalidOperationException("PUBLICATION_WORKER_SUPERVISOR_SID_COLLISION");
        this.allowSmokeDirectoryOwner = allowSmokeDirectoryOwner;
        ValidatePublicationDirectoryTree();
    }

    internal string Publish(string key, string contentHash, ReadOnlySpan<byte> bytes)
    {
        if (bytes.IsEmpty || bytes.Length > maximumObjectBytes)
            throw new InvalidDataException("PUBLICATION_PAYLOAD_SIZE_REJECTED");

        var publicationKey = key ?? string.Empty;
        var match = KeyPattern.Match(publicationKey);
        if (!match.Success || !StringComparer.Ordinal.Equals(match.Groups[1].Value,
                match.Groups[2].Value[..2]))
            throw new InvalidDataException("PUBLICATION_KEY_INVALID");

        var digest = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
        if (!StringComparer.Ordinal.Equals(contentHash, "sha256:" + digest) ||
            !StringComparer.Ordinal.Equals(match.Groups[2].Value, digest))
            throw new InvalidDataException("PUBLICATION_HASH_MISMATCH");

        var hashDirectory = Path.Combine(objectRoot, "sha256");
        var shardDirectory = Path.Combine(hashDirectory, digest[..2]);
        EnsureExistingDirectory(objectRoot);
        EnsureExistingDirectory(hashDirectory);
        EnsureExistingDirectory(shardDirectory);
        ValidatePublicationDirectoryAcl(
            objectRoot, workerSid, supervisorSid, allowSmokeDirectoryOwner, isShard: false);
        ValidatePublicationDirectoryAcl(
            hashDirectory, workerSid, supervisorSid, allowSmokeDirectoryOwner, isShard: false);
        ValidatePublicationDirectoryAcl(
            shardDirectory, workerSid, supervisorSid, allowSmokeDirectoryOwner, isShard: true);

        var targetPath = Path.Combine(shardDirectory, digest);
        if (File.Exists(targetPath))
        {
            VerifyExistingObject(targetPath, digest, bytes);
            ValidatePublishedObjectAcl(targetPath);
            return publicationKey;
        }

        var temporaryPath = Path.Combine(shardDirectory, ".pending-" + Guid.NewGuid().ToString("N"));
        using var handle = CreateStagingFile(temporaryPath);
        if (handle.IsInvalid)
            throw new IOException("PUBLICATION_STAGING_CREATE_FAILED", Marshal.GetExceptionForHR(
                Marshal.GetHRForLastWin32Error()));
        ValidateStagingObjectAcl(temporaryPath, supervisorSid);

        using (var stream = new FileStream(handle, FileAccess.Write, 64 * 1024, isAsync: false))
        {
            var published = false;
            try
            {
                stream.Write(bytes);
                stream.Flush(true);

                // The retained handle already has DELETE access. Applying the protected
                // final DACL now removes path-based publisher write/delete access without
                // revoking the access already granted to this handle.
                ApplyDaclByHandle(stream.SafeFileHandle, CreatePublishedObjectSecurity());

                try
                {
                    RenameByHandle(stream.SafeFileHandle, targetPath);
                    published = true;
                }
                catch (IOException) when (File.Exists(targetPath))
                {
                    VerifyExistingObject(targetPath, digest, bytes);
                    ValidatePublishedObjectAcl(targetPath);
                }
            }
            finally
            {
                if (!published)
                    MarkForDeletion(stream.SafeFileHandle);
            }
        }

        return publicationKey;
    }

    internal static int RunSmoke()
    {
        var root = Path.Combine(Path.GetTempPath(),
            "mysticos-object-publisher-smoke-" + Guid.NewGuid().ToString("N"));
        SecurityIdentifier? cleanupSid = null;
        try
        {
            var testWorkerSid = new SecurityIdentifier("S-1-5-21-111111111-222222222-333333333-1001");
            var testSupervisorSid = WindowsIdentity.GetCurrent().User
                ?? throw new UnauthorizedAccessException("PUBLICATION_SMOKE_CURRENT_SID_UNAVAILABLE");
            cleanupSid = testSupervisorSid;
            ProvisionSmokeDirectoryTree(root, testWorkerSid, testSupervisorSid);
            var payload = Encoding.UTF8.GetBytes("MysticOS immutable publication smoke");
            var digest = Convert.ToHexString(SHA256.HashData(payload)).ToLowerInvariant();
            var key = "sha256/" + digest[..2] + "/" + digest;
            var contentHash = "sha256:" + digest;
            var publisher = new WindowsObjectPublicationPublisher(
                root, 1024, testWorkerSid, testSupervisorSid, allowSmokeDirectoryOwner: true);

            if (!StringComparer.Ordinal.Equals(publisher.Publish(key, contentHash, payload), key) ||
                !StringComparer.Ordinal.Equals(publisher.Publish(key, contentHash, payload), key))
                throw new InvalidOperationException("PUBLICATION_IDEMPOTENCY_SMOKE_FAILED");

            var target = Path.Combine(root, "sha256", digest[..2], digest);
            if (!File.ReadAllBytes(target).AsSpan().SequenceEqual(payload))
                throw new InvalidOperationException("PUBLICATION_BYTE_PRESERVATION_SMOKE_FAILED");
            ValidatePublishedObjectAcl(target, testWorkerSid, testSupervisorSid);

            try
            {
                publisher.Publish("../outside", contentHash, payload);
                throw new InvalidOperationException("PUBLICATION_INVALID_KEY_WAS_ACCEPTED");
            }
            catch (InvalidDataException error) when (error.Message == "PUBLICATION_KEY_INVALID")
            {
            }

            var collisionPayload = Encoding.UTF8.GetBytes("MysticOS collision fixture");
            var collisionDigest = Convert.ToHexString(SHA256.HashData(collisionPayload)).ToLowerInvariant();
            var collisionKey = "sha256/" + collisionDigest[..2] + "/" + collisionDigest;
            var collisionShardDirectory = Path.Combine(root, "sha256", collisionDigest[..2]);
            var collisionTarget = Path.Combine(collisionShardDirectory, collisionDigest);
            File.WriteAllBytes(collisionTarget,
                Enumerable.Repeat((byte)0x58, collisionPayload.Length).ToArray());
            FileSystemAclExtensions.SetAccessControl(
                new FileInfo(collisionTarget), publisher.CreatePublishedObjectSecurity());
            try
            {
                publisher.Publish(collisionKey, "sha256:" + collisionDigest, collisionPayload);
                throw new InvalidOperationException("PUBLICATION_EXISTING_OBJECT_WAS_REPLACED");
            }
            catch (InvalidDataException error) when (
                error.Message == "PUBLICATION_EXISTING_OBJECT_CONFLICT")
            {
            }

            Console.WriteLine("OBJECT_PUBLICATION_PREPROVISIONED_256_SHARDS=PASS");
            Console.WriteLine("OBJECT_PUBLICATION_STAGING_DACL=PASS");
            Console.WriteLine("OBJECT_PUBLICATION_HASH_AND_KEY=PASS");
            Console.WriteLine("OBJECT_PUBLICATION_NO_OVERWRITE=PASS");
            Console.WriteLine("OBJECT_PUBLICATION_COLLISION_VERIFICATION=PASS");
            Console.WriteLine("OBJECT_PUBLICATION_FINAL_DACL=PASS");
            Console.WriteLine("OBJECT_PUBLICATION_HANDLE_RENAME=PASS");
            return 0;
        }
        finally
        {
            if (cleanupSid is not null)
                CleanupSmokeDirectoryTree(root, cleanupSid);
            else if (Directory.Exists(root))
                Directory.Delete(root, recursive: true);
        }
    }

    private void ValidatePublicationDirectoryTree()
    {
        var hashDirectory = Path.Combine(objectRoot, "sha256");
        EnsureExistingDirectory(objectRoot);
        EnsureExistingDirectory(hashDirectory);
        ValidatePublicationDirectoryAcl(
            objectRoot, workerSid, supervisorSid, allowSmokeDirectoryOwner, isShard: false);
        ValidatePublicationDirectoryAcl(
            hashDirectory, workerSid, supervisorSid, allowSmokeDirectoryOwner, isShard: false);

        for (var shard = 0; shard < 256; shard++)
        {
            var shardPath = Path.Combine(hashDirectory, shard.ToString("x2"));
            EnsureExistingDirectory(shardPath);
            ValidatePublicationDirectoryAcl(
                shardPath, workerSid, supervisorSid, allowSmokeDirectoryOwner, isShard: true);
        }
    }

    private static void EnsureExistingDirectory(string path)
    {
        if (!Directory.Exists(path))
            throw new DirectoryNotFoundException("PUBLICATION_PREPROVISIONED_DIRECTORY_MISSING");

        var attributes = File.GetAttributes(path);
        if ((attributes & FileAttributes.ReparsePoint) != 0 ||
            (attributes & FileAttributes.Directory) == 0)
            throw new InvalidDataException("PUBLICATION_DIRECTORY_REPARSE_POINT_REJECTED");
    }

    private static DirectorySecurity CreatePublicationDirectorySecurity(
        SecurityIdentifier expectedWorkerSid,
        SecurityIdentifier expectedSupervisorSid,
        bool isShard)
    {
        var security = new DirectorySecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new FileSystemAccessRule(
            LocalSystem, FileSystemRights.FullControl | FileSystemRights.Synchronize, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            Administrators, FileSystemRights.FullControl | FileSystemRights.Synchronize, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            expectedWorkerSid, FileSystemRights.ReadAndExecute | FileSystemRights.Synchronize, AccessControlType.Allow));

        var supervisorRights = FileSystemRights.Traverse |
            FileSystemRights.ReadAttributes |
            FileSystemRights.ReadPermissions |
            FileSystemRights.Synchronize;
        if (isShard)
            supervisorRights |= FileSystemRights.CreateFiles;

        security.AddAccessRule(new FileSystemAccessRule(
            expectedSupervisorSid, supervisorRights, AccessControlType.Allow));
        return security;
    }

    private static void ValidatePublicationDirectoryAcl(
        string path,
        SecurityIdentifier expectedWorkerSid,
        SecurityIdentifier expectedSupervisorSid,
        bool allowSmokeOwner,
        bool isShard)
    {
        var security = FileSystemAclExtensions.GetAccessControl(new DirectoryInfo(path));
        if (!security.AreAccessRulesProtected)
            throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_DACL_NOT_PROTECTED");

        var owner = security.GetOwner(typeof(SecurityIdentifier)) as SecurityIdentifier;
        if (owner is null ||
            (!owner.Equals(LocalSystem) &&
             !owner.Equals(Administrators) &&
             !(allowSmokeOwner && owner.Equals(expectedSupervisorSid))))
            throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_OWNER_INVALID");

        var rules = security.GetAccessRules(true, true, typeof(SecurityIdentifier));
        if (rules.Count != 4)
            throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_DACL_RULE_COUNT_INVALID");

        var expectedSupervisorRights = FileSystemRights.Traverse |
            FileSystemRights.ReadAttributes |
            FileSystemRights.ReadPermissions;
        if (isShard)
            expectedSupervisorRights |= FileSystemRights.CreateFiles;

        var seenSystem = false;
        var seenAdministrators = false;
        var seenWorker = false;
        var seenSupervisor = false;
        foreach (AuthorizationRule rule in rules)
        {
            if (rule is not FileSystemAccessRule access ||
                access.AccessControlType != AccessControlType.Allow ||
                access.IsInherited ||
                access.InheritanceFlags != InheritanceFlags.None ||
                access.PropagationFlags != PropagationFlags.None)
                throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_DACL_RULE_INVALID");

            var sid = access.IdentityReference as SecurityIdentifier
                ?? throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_DACL_SID_INVALID");
            var expectedRights = sid.Equals(LocalSystem) || sid.Equals(Administrators)
                ? FileSystemRights.FullControl | FileSystemRights.Synchronize
                : sid.Equals(expectedWorkerSid)
                    ? FileSystemRights.ReadAndExecute | FileSystemRights.Synchronize
                    : sid.Equals(expectedSupervisorSid)
                        ? expectedSupervisorRights | FileSystemRights.Synchronize
                        : (FileSystemRights)(-1);
            if (access.FileSystemRights != expectedRights)
                throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_DACL_RIGHTS_INVALID");

            if (sid.Equals(LocalSystem) && !seenSystem) seenSystem = true;
            else if (sid.Equals(Administrators) && !seenAdministrators) seenAdministrators = true;
            else if (sid.Equals(expectedWorkerSid) && !seenWorker) seenWorker = true;
            else if (sid.Equals(expectedSupervisorSid) && !seenSupervisor) seenSupervisor = true;
            else throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_DACL_PRINCIPAL_INVALID");
        }

        if (!seenSystem || !seenAdministrators || !seenWorker || !seenSupervisor)
            throw new UnauthorizedAccessException("PUBLICATION_DIRECTORY_DACL_PRINCIPAL_MISSING");
    }

    private static void ProvisionSmokeDirectoryTree(
        string root,
        SecurityIdentifier testWorkerSid,
        SecurityIdentifier testSupervisorSid)
    {
        var hashDirectory = Path.Combine(root, "sha256");
        Directory.CreateDirectory(hashDirectory);
        for (var shard = 0; shard < 256; shard++)
            Directory.CreateDirectory(Path.Combine(hashDirectory, shard.ToString("x2")));

        FileSystemAclExtensions.SetAccessControl(
            new DirectoryInfo(root),
            CreatePublicationDirectorySecurity(testWorkerSid, testSupervisorSid, isShard: false));
        FileSystemAclExtensions.SetAccessControl(
            new DirectoryInfo(hashDirectory),
            CreatePublicationDirectorySecurity(testWorkerSid, testSupervisorSid, isShard: false));
        for (var shard = 0; shard < 256; shard++)
        {
            var shardPath = Path.Combine(hashDirectory, shard.ToString("x2"));
            FileSystemAclExtensions.SetAccessControl(
                new DirectoryInfo(shardPath),
                CreatePublicationDirectorySecurity(testWorkerSid, testSupervisorSid, isShard: true));
        }
    }

    private static void CleanupSmokeDirectoryTree(string root, SecurityIdentifier cleanupSid)
    {
        if (!Directory.Exists(root))
            return;

        var hashDirectory = Path.Combine(root, "sha256");
        for (var shard = 0; shard < 256; shard++)
        {
            var shardPath = Path.Combine(hashDirectory, shard.ToString("x2"));
            if (Directory.Exists(shardPath))
                RestoreSmokeCleanupAcl(shardPath, cleanupSid);
        }
        if (Directory.Exists(hashDirectory))
            RestoreSmokeCleanupAcl(hashDirectory, cleanupSid);
        RestoreSmokeCleanupAcl(root, cleanupSid);

        foreach (var file in Directory.EnumerateFiles(root, "*", SearchOption.AllDirectories))
        {
            try { File.SetAttributes(file, FileAttributes.Normal); }
            catch { }
        }
        Directory.Delete(root, recursive: true);
    }

    private static void RestoreSmokeCleanupAcl(string path, SecurityIdentifier cleanupSid)
    {
        var security = new DirectorySecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new FileSystemAccessRule(
            LocalSystem, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            Administrators, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            cleanupSid, FileSystemRights.FullControl, AccessControlType.Allow));
        FileSystemAclExtensions.SetAccessControl(new DirectoryInfo(path), security);
    }

    private FileSecurity CreateStagingObjectSecurity()
    {
        var security = new FileSecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new FileSystemAccessRule(
            LocalSystem, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            Administrators, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            supervisorSid,
            FileSystemRights.Write |
                FileSystemRights.ReadPermissions |
                FileSystemRights.Delete |
                FileSystemRights.ChangePermissions |
                FileSystemRights.Synchronize,
            AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            OwnerRights, FileSystemRights.ReadPermissions, AccessControlType.Allow));
        return security;
    }

    private SafeFileHandle CreateStagingFile(string path)
    {
        var securityDescriptor = CreateStagingObjectSecurity().GetSecurityDescriptorBinaryForm();
        var pinnedDescriptor = GCHandle.Alloc(securityDescriptor, GCHandleType.Pinned);
        var attributesPointer = Marshal.AllocHGlobal(Marshal.SizeOf<NativeSecurityAttributes>());
        try
        {
            var attributes = new NativeSecurityAttributes
            {
                Length = (uint)Marshal.SizeOf<NativeSecurityAttributes>(),
                SecurityDescriptor = pinnedDescriptor.AddrOfPinnedObject(),
                InheritHandle = false
            };
            Marshal.StructureToPtr(attributes, attributesPointer, fDeleteOld: false);
            return CreateFileW(
                path,
                GenericWrite | DeleteAccess | WriteDacAccess,
                FileShareAll,
                attributesPointer,
                CreateNew,
                FileAttributeNormal,
                IntPtr.Zero);
        }
        finally
        {
            Marshal.FreeHGlobal(attributesPointer);
            pinnedDescriptor.Free();
        }
    }

    private static void ApplyDaclByHandle(SafeFileHandle handle, FileSecurity security)
    {
        var descriptor = security.GetSecurityDescriptorBinaryForm();
        var rawDescriptor = new RawSecurityDescriptor(descriptor, 0);
        var dacl = rawDescriptor.DiscretionaryAcl
            ?? throw new InvalidOperationException("PUBLICATION_FINAL_DACL_MISSING");
        var aclBytes = new byte[dacl.BinaryLength];
        dacl.GetBinaryForm(aclBytes, 0);
        var pinnedAcl = GCHandle.Alloc(aclBytes, GCHandleType.Pinned);
        try
        {
            var result = SetSecurityInfo(
                handle,
                SeFileObject,
                DaclSecurityInformation | ProtectedDaclSecurityInformation,
                IntPtr.Zero,
                IntPtr.Zero,
                pinnedAcl.AddrOfPinnedObject(),
                IntPtr.Zero);
            if (result != 0)
                throw new IOException("PUBLICATION_HANDLE_DACL_APPLY_FAILED", new Win32Exception((int)result));
        }
        finally
        {
            pinnedAcl.Free();
        }
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct NativeSecurityAttributes
    {
        internal uint Length;
        internal IntPtr SecurityDescriptor;
        [MarshalAs(UnmanagedType.Bool)]
        internal bool InheritHandle;
    }

    private FileSecurity CreatePublishedObjectSecurity()
    {
        var security = new FileSecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new FileSystemAccessRule(
            LocalSystem, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            Administrators, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            workerSid, FileSystemRights.ReadAndExecute, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            supervisorSid, FileSystemRights.Read, AccessControlType.Allow));
        // OWNER RIGHTS suppresses the owner's implicit WRITE_DAC/READ_CONTROL grant.
        security.AddAccessRule(new FileSystemAccessRule(
            OwnerRights, FileSystemRights.ReadPermissions, AccessControlType.Allow));
        return security;
    }

    private static void ValidateStagingObjectAcl(string path, SecurityIdentifier expectedSupervisorSid)
    {
        var security = FileSystemAclExtensions.GetAccessControl(
            new FileInfo(path), AccessControlSections.Owner | AccessControlSections.Access);
        if (!security.AreAccessRulesProtected)
            throw new UnauthorizedAccessException("PUBLICATION_STAGING_DACL_NOT_PROTECTED");

        var rules = security.GetAccessRules(true, true, typeof(SecurityIdentifier));
        if (rules.Count != 4)
            throw new UnauthorizedAccessException("PUBLICATION_STAGING_DACL_RULE_COUNT_INVALID");

        var expectedSupervisorRights = FileSystemRights.Write |
            FileSystemRights.ReadPermissions |
            FileSystemRights.Delete |
            FileSystemRights.ChangePermissions |
            FileSystemRights.Synchronize;
        var seenSystem = false;
        var seenAdministrators = false;
        var seenSupervisor = false;
        var seenOwnerRights = false;
        foreach (AuthorizationRule rule in rules)
        {
            if (rule is not FileSystemAccessRule access ||
                access.AccessControlType != AccessControlType.Allow ||
                access.IsInherited ||
                access.InheritanceFlags != InheritanceFlags.None ||
                access.PropagationFlags != PropagationFlags.None)
                throw new UnauthorizedAccessException("PUBLICATION_STAGING_DACL_RULE_INVALID");

            var sid = access.IdentityReference as SecurityIdentifier
                ?? throw new UnauthorizedAccessException("PUBLICATION_STAGING_DACL_SID_INVALID");
            var expectedRights = sid.Equals(LocalSystem) || sid.Equals(Administrators)
                ? FileSystemRights.FullControl | FileSystemRights.Synchronize
                : sid.Equals(expectedSupervisorSid)
                    ? expectedSupervisorRights
                    : sid.Equals(OwnerRights)
                        ? FileSystemRights.ReadPermissions | FileSystemRights.Synchronize
                        : (FileSystemRights)(-1);
            if (access.FileSystemRights != expectedRights)
                throw new UnauthorizedAccessException("PUBLICATION_STAGING_DACL_RIGHTS_INVALID");

            if (sid.Equals(LocalSystem) && !seenSystem) seenSystem = true;
            else if (sid.Equals(Administrators) && !seenAdministrators) seenAdministrators = true;
            else if (sid.Equals(expectedSupervisorSid) && !seenSupervisor) seenSupervisor = true;
            else if (sid.Equals(OwnerRights) && !seenOwnerRights) seenOwnerRights = true;
            else throw new UnauthorizedAccessException("PUBLICATION_STAGING_DACL_PRINCIPAL_INVALID");
        }

        if (!seenSystem || !seenAdministrators || !seenSupervisor || !seenOwnerRights)
            throw new UnauthorizedAccessException("PUBLICATION_STAGING_DACL_PRINCIPAL_MISSING");
    }

    private void ValidatePublishedObjectAcl(string path) =>
        ValidatePublishedObjectAcl(path, workerSid, supervisorSid);

    private static void ValidatePublishedObjectAcl(
        string path,
        SecurityIdentifier expectedWorkerSid,
        SecurityIdentifier expectedSupervisorSid)
    {
        var security = FileSystemAclExtensions.GetAccessControl(
            new FileInfo(path), AccessControlSections.Owner | AccessControlSections.Access);
        if (!security.AreAccessRulesProtected)
            throw new UnauthorizedAccessException("PUBLICATION_FINAL_DACL_NOT_PROTECTED");

        var owner = security.GetOwner(typeof(SecurityIdentifier)) as SecurityIdentifier;
        if (owner is null)
            throw new UnauthorizedAccessException("PUBLICATION_FINAL_OWNER_INVALID");

        var rules = security.GetAccessRules(true, true, typeof(SecurityIdentifier));
        if (rules.Count != 5)
            throw new UnauthorizedAccessException("PUBLICATION_FINAL_DACL_RULE_COUNT_INVALID");

        var seenSystem = false;
        var seenAdministrators = false;
        var seenWorker = false;
        var seenSupervisor = false;
        var seenOwnerRights = false;
        foreach (AuthorizationRule rule in rules)
        {
            if (rule is not FileSystemAccessRule access ||
                access.AccessControlType != AccessControlType.Allow ||
                access.IsInherited ||
                access.InheritanceFlags != InheritanceFlags.None ||
                access.PropagationFlags != PropagationFlags.None)
                throw new UnauthorizedAccessException("PUBLICATION_FINAL_DACL_RULE_INVALID");

            var sid = access.IdentityReference as SecurityIdentifier
                ?? throw new UnauthorizedAccessException("PUBLICATION_FINAL_DACL_SID_INVALID");
            var expected = sid.Equals(LocalSystem) || sid.Equals(Administrators)
                ? FileSystemRights.FullControl | FileSystemRights.Synchronize
                : sid.Equals(expectedWorkerSid)
                    ? FileSystemRights.ReadAndExecute | FileSystemRights.Synchronize
                    : sid.Equals(expectedSupervisorSid)
                        ? FileSystemRights.Read | FileSystemRights.Synchronize
                        : sid.Equals(OwnerRights)
                            ? FileSystemRights.ReadPermissions | FileSystemRights.Synchronize
                            : (FileSystemRights)(-1);
            if (access.FileSystemRights != expected)
                throw new UnauthorizedAccessException("PUBLICATION_FINAL_DACL_RIGHTS_INVALID");

            if (sid.Equals(LocalSystem) && !seenSystem) seenSystem = true;
            else if (sid.Equals(Administrators) && !seenAdministrators) seenAdministrators = true;
            else if (sid.Equals(expectedWorkerSid) && !seenWorker) seenWorker = true;
            else if (sid.Equals(expectedSupervisorSid) && !seenSupervisor) seenSupervisor = true;
            else if (sid.Equals(OwnerRights) && !seenOwnerRights) seenOwnerRights = true;
            else throw new UnauthorizedAccessException("PUBLICATION_FINAL_DACL_PRINCIPAL_INVALID");
        }

        if (!seenSystem || !seenAdministrators || !seenWorker || !seenSupervisor || !seenOwnerRights)
            throw new UnauthorizedAccessException("PUBLICATION_FINAL_DACL_PRINCIPAL_MISSING");
    }

    private static void RenameByHandle(SafeFileHandle handle, string targetPath)
    {
        var name = Encoding.Unicode.GetBytes(Path.GetFullPath(targetPath));
        var bufferLength = checked(20 + name.Length);
        var buffer = Marshal.AllocHGlobal(bufferLength);
        try
        {
            for (var index = 0; index < bufferLength; index++)
                Marshal.WriteByte(buffer, index, 0);
            Marshal.WriteByte(buffer, 0, 0); // ReplaceIfExists = false.
            Marshal.WriteIntPtr(buffer, 8, IntPtr.Zero); // Fully-qualified target path.
            Marshal.WriteInt32(buffer, 16, name.Length);
            Marshal.Copy(name, 0, IntPtr.Add(buffer, 20), name.Length);
            if (!SetFileInformationByHandle(handle, FileRenameInfo, buffer, (uint)bufferLength))
                throw new IOException("PUBLICATION_HANDLE_RENAME_FAILED", Marshal.GetExceptionForHR(
                    Marshal.GetHRForLastWin32Error()));
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void MarkForDeletion(SafeFileHandle handle)
    {
        var buffer = Marshal.AllocHGlobal(1);
        try
        {
            Marshal.WriteByte(buffer, 0, 1);
            if (!SetFileInformationByHandle(handle, FileDispositionInfo, buffer, 1))
                throw new IOException("PUBLICATION_STAGING_CLEANUP_FAILED", Marshal.GetExceptionForHR(
                    Marshal.GetHRForLastWin32Error()));
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void VerifyExistingObject(string path, string expectedDigest, ReadOnlySpan<byte> expectedBytes)
    {
        var attributes = File.GetAttributes(path);
        if ((attributes & (FileAttributes.Directory | FileAttributes.ReparsePoint)) != 0)
            throw new InvalidDataException("PUBLICATION_EXISTING_OBJECT_NOT_REGULAR");

        var info = new FileInfo(path);
        if (info.Length != expectedBytes.Length)
            throw new InvalidDataException("PUBLICATION_EXISTING_OBJECT_CONFLICT");

        var existing = File.ReadAllBytes(path);
        var actualDigest = Convert.ToHexString(SHA256.HashData(existing)).ToLowerInvariant();
        if (!StringComparer.Ordinal.Equals(actualDigest, expectedDigest) ||
            !existing.AsSpan().SequenceEqual(expectedBytes))
            throw new InvalidDataException("PUBLICATION_EXISTING_OBJECT_CONFLICT");
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true, EntryPoint = "CreateFileW")]
    private static extern SafeFileHandle CreateFileW(
        string fileName,
        uint desiredAccess,
        uint shareMode,
        IntPtr securityAttributes,
        uint creationDisposition,
        uint flagsAndAttributes,
        IntPtr templateFile);

    [DllImport("advapi32.dll")]
    private static extern uint SetSecurityInfo(
        SafeFileHandle handle,
        uint objectType,
        uint securityInfo,
        IntPtr owner,
        IntPtr group,
        IntPtr dacl,
        IntPtr sacl);

    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool SetFileInformationByHandle(
        SafeFileHandle file,
        uint fileInformationClass,
        IntPtr fileInformation,
        uint bufferSize);
}
