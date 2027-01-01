using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Principal;
using System.Security.AccessControl;
using System.Security.Cryptography;

#pragma warning disable CS0649 // Win32 fills these interop structure fields.

namespace MysticOS.WindowsSupervisor;

internal static class WindowsWorkerTokenProvider
{
    private const string WorkerAccount = "MysticLotteryWorker";
    private const string CredentialSecretName = "L$MysticOSLotteryCaptureWorkerCredential";
    private const string MediumIntegritySid = "S-1-16-8192";
    private const uint SecretSetValue = 0x0001;
    private const uint SecretQueryValue = 0x0002;
    private const uint MaximumAllowed = 0x02000000;
    private const uint Logon32LogonBatch = 4;
    private const uint Logon32ProviderDefault = 0;
    private const uint GroupMandatory = 0x00000001;
    private const uint GroupEnabledByDefault = 0x00000002;
    private const uint GroupEnabled = 0x00000004;
    private const uint GroupIntegrity = 0x00000020;
    private const uint GroupIntegrityEnabled = 0x00000040;
    private const uint GroupLogonId = 0xC0000000;
    private const uint EnabledGroupAttributes =
        GroupMandatory | GroupEnabledByDefault | GroupEnabled;
    private const uint LogonGroupAttributes = GroupLogonId | EnabledGroupAttributes;
    private const uint IntegrityGroupAttributes = GroupIntegrity | GroupIntegrityEnabled;
    private const int TokenUser = 1;
    private const int TokenGroups = 2;
    private const int TokenPrimaryGroup = 5;
    private const int TokenStatisticsInformation = 10;
    private const int TokenSessionId = 12;
    private const int LocalAccountPrimaryGroupRid = 513;
    private const int TokenType = 8;
    private const int TokenImpersonationLevel = 9;
    private const int TokenRestrictedSids = 11;
    private const int TokenHasRestrictions = 21;
    private const int TokenPrivileges = 3;
    private const int TokenIntegrityLevel = 25;

    private static readonly HashSet<string> AllowedGroups = new(StringComparer.Ordinal)
    {
        "S-1-1-0",          // Everyone
        "S-1-5-3",          // Batch
        "S-1-5-11",         // Authenticated Users
        "S-1-5-113",        // Local account
        "S-1-5-32-545"      // BUILTIN\Users
    };

    private static readonly HashSet<string> ExpectedContextGroups = new(StringComparer.Ordinal)
    {
        "S-1-2-0",          // Local
        "S-1-2-1",          // Console Logon
        "S-1-5-15",         // This Organization; observed on the standalone M1 tokens
        "S-1-5-64-10"       // NTLM Authentication
    };

    internal static int RunLsaApiSurfaceSmoke()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("WORKER_LSA_API_SMOKE=UNSUPPORTED_PLATFORM");
            return 3;
        }

        IntPtr policy = IntPtr.Zero;
        IntPtr secretHandle = IntPtr.Zero;
        IntPtr unexpectedValue = IntPtr.Zero;
        try
        {
            if (SecretSetValue != 0x0001 || SecretQueryValue != 0x0002)
                throw new InvalidOperationException("WORKER_LSA_SECRET_ACCESS_MASKS_INVALID");
            Console.WriteLine("WORKER_LSA_SECRET_ACCESS_MASKS=PASS");

            var attributes = new LsaObjectAttributes
            {
                Length = Marshal.SizeOf<LsaObjectAttributes>()
            };
            var status = Native.LsaOpenPolicy(IntPtr.Zero, ref attributes, 0, out policy);
            ThrowLsaStatus(status, "LsaOpenPolicy");
            if (policy == IntPtr.Zero)
                throw new InvalidOperationException("WORKER_LSA_POLICY_HANDLE_EMPTY");

            var probeName = "L$MysticOSLsaApiProbe-" + Guid.NewGuid().ToString("N");
            var namePointer = Marshal.StringToHGlobalUni(probeName);
            try
            {
                var name = new LsaUnicodeString
                {
                    Buffer = namePointer,
                    Length = checked((ushort)(probeName.Length * sizeof(char))),
                    MaximumLength = checked((ushort)((probeName.Length + 1) * sizeof(char)))
                };
                status = Native.LsaOpenSecret(policy, ref name, SecretQueryValue, out secretHandle);
                if (status == 0)
                    throw new InvalidOperationException("WORKER_LSA_API_PROBE_NAME_COLLISION");
                if (status != unchecked((int)0xC0000034))
                    ThrowLsaStatus(status, "LsaOpenSecretMissingProbe");
                if (secretHandle != IntPtr.Zero)
                    throw new InvalidOperationException("WORKER_LSA_API_PROBE_UNEXPECTED_HANDLE");
            }
            finally
            {
                Marshal.FreeHGlobal(namePointer);
            }

            status = Native.LsaQuerySecret(
                IntPtr.Zero, out unexpectedValue, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero);
            if (unexpectedValue != IntPtr.Zero)
            {
                _ = Native.LsaFreeMemory(unexpectedValue);
                unexpectedValue = IntPtr.Zero;
            }
            if (status == 0)
                throw new InvalidOperationException("WORKER_LSA_QUERY_ACCEPTED_INVALID_HANDLE");
            if (status != unchecked((int)0xC0000008))
                ThrowLsaStatus(status, "LsaQuerySecretInvalidHandleProbe");

            Console.WriteLine("WORKER_LSA_POLICY_HANDLE_ZERO_ACCESS=PASS");
            Console.WriteLine("WORKER_LSA_SECRET_QUERY_API_SURFACE=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_LSA_API_SMOKE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
        finally
        {
            if (unexpectedValue != IntPtr.Zero)
                _ = Native.LsaFreeMemory(unexpectedValue);
            if (secretHandle != IntPtr.Zero)
                _ = Native.LsaClose(secretHandle);
            if (policy != IntPtr.Zero)
                _ = Native.LsaClose(policy);
        }
    }


    internal static unsafe int RunDirectNativeCredentialSecretProbe()
    {
        if (!OperatingSystem.IsWindows())
            return 3;

        IntPtr library = IntPtr.Zero;
        IntPtr policy = IntPtr.Zero;
        IntPtr secretHandle = IntPtr.Zero;
        IntPtr secretValue = IntPtr.Zero;
        IntPtr keyPointer = IntPtr.Zero;
        try
        {
            library = NativeLibrary.Load("advapi32.dll");

            // The secret DACL ACEs were read back from LSA and verified independently.
            // Run the matching-token access check before the native query, then stop
            // in the service's one-shot diagnostic path without acquiring a Worker token.
            Console.WriteLine("NATIVE_ABI_TOKEN_DIAGNOSTICS=" +
                DescribeCurrentProcessAndThreadTokens());
            Console.WriteLine("NATIVE_ABI_AUDITED_DACL_ACCESSCHECK=" +
                ProbeSecretDaclAccessCheck());

            var openPolicy = (delegate* unmanaged[Stdcall]<IntPtr, LsaObjectAttributes*, uint, IntPtr*, int>)
                NativeLibrary.GetExport(library, "LsaOpenPolicy");
            var openSecret = (delegate* unmanaged[Stdcall]<IntPtr, LsaUnicodeString*, uint, IntPtr*, int>)
                NativeLibrary.GetExport(library, "LsaOpenSecret");
            var querySecret = (delegate* unmanaged[Stdcall]<IntPtr, IntPtr*, IntPtr, IntPtr, IntPtr, int>)
                NativeLibrary.GetExport(library, "LsaQuerySecret");
            var close = (delegate* unmanaged[Stdcall]<IntPtr, int>)
                NativeLibrary.GetExport(library, "LsaClose");
            var freeMemory = (delegate* unmanaged[Stdcall]<IntPtr, int>)
                NativeLibrary.GetExport(library, "LsaFreeMemory");
            var ntStatusToWinError = (delegate* unmanaged[Stdcall]<int, uint>)
                NativeLibrary.GetExport(library, "LsaNtStatusToWinError");

            var attributes = new LsaObjectAttributes
            {
                Length = Marshal.SizeOf<LsaObjectAttributes>()
            };
            var openPolicyStatus = openPolicy(IntPtr.Zero, &attributes, 0, &policy);
            Console.WriteLine($"NATIVE_ABI_POLICY_OPEN=0x{unchecked((uint)openPolicyStatus):X8}");
            if (openPolicyStatus != 0 || policy == IntPtr.Zero)
                return ReportNativeLsaFailure("LsaOpenPolicy", openPolicyStatus, ntStatusToWinError);

            keyPointer = Marshal.StringToHGlobalUni(CredentialSecretName);
            var key = new LsaUnicodeString
            {
                Buffer = keyPointer,
                Length = checked((ushort)(CredentialSecretName.Length * sizeof(char))),
                MaximumLength = checked((ushort)((CredentialSecretName.Length + 1) * sizeof(char)))
            };
            var openSecretStatus = openSecret(policy, &key, SecretQueryValue, &secretHandle);
            Console.WriteLine(
                $"NATIVE_ABI_SECRET_OPEN=0x{unchecked((uint)openSecretStatus):X8}; HANDLE_NONZERO={secretHandle != IntPtr.Zero}");
            if (openSecretStatus != 0 || secretHandle == IntPtr.Zero)
                return ReportNativeLsaFailure("LsaOpenSecret", openSecretStatus, ntStatusToWinError);

            var queryStatus = querySecret(secretHandle, null, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero);
            Console.WriteLine(
                $"NATIVE_ABI_SECRET_QUERY_NULL_OUTPUT=0x{unchecked((uint)queryStatus):X8}");
            if (queryStatus != 0)
            {
                Console.WriteLine(
                    "NATIVE_ABI_SECRET_QUERY_SAME_HANDLE_AS_IMPERSONATED_SERVICE=" +
                    ProbeSecretQueryWithImpersonatedServiceToken(secretHandle));
                return ReportNativeLsaFailure("LsaQuerySecretNullOutput", queryStatus, ntStatusToWinError);
            }

            Console.WriteLine("NATIVE_ABI_SECRET_QUERY_NULL_OUTPUT=PASS; SECRET_VALUE_NOT_REQUESTED");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine($"NATIVE_ABI_SECRET_PROBE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
        finally
        {
            if (secretValue != IntPtr.Zero && library != IntPtr.Zero)
            {
                try
                {
                    var value = *(LsaUnicodeString*)secretValue;
                    if (value.Buffer != IntPtr.Zero && value.Length > 0 &&
                        value.Length <= 4096 && (value.Length & 1) == 0)
                        ZeroMemory(value.Buffer, value.Length);
                }
                catch { }
                var freeMemory = (delegate* unmanaged[Stdcall]<IntPtr, int>)
                    NativeLibrary.GetExport(library, "LsaFreeMemory");
                _ = freeMemory(secretValue);
            }
            if (keyPointer != IntPtr.Zero)
                Marshal.FreeHGlobal(keyPointer);
            if (secretHandle != IntPtr.Zero && library != IntPtr.Zero)
            {
                var close = (delegate* unmanaged[Stdcall]<IntPtr, int>)
                    NativeLibrary.GetExport(library, "LsaClose");
                _ = close(secretHandle);
            }
            if (policy != IntPtr.Zero && library != IntPtr.Zero)
            {
                var close = (delegate* unmanaged[Stdcall]<IntPtr, int>)
                    NativeLibrary.GetExport(library, "LsaClose");
                _ = close(policy);
            }
            if (library != IntPtr.Zero)
                NativeLibrary.Free(library);
        }
    }

    private static unsafe string ProbeSecretQueryWithImpersonatedServiceToken(IntPtr existingSecretHandle)
    {
        SafeKernelHandle? processToken = null;
        SafeKernelHandle? impersonationToken = null;
        var impersonating = false;
        IntPtr library = IntPtr.Zero;
        IntPtr policyHandle = IntPtr.Zero;
        IntPtr secretHandle = IntPtr.Zero;
        IntPtr keyPointer = IntPtr.Zero;
        try
        {
            if (!Native.OpenProcessToken(
                Native.GetCurrentProcess(), 0x0002 | 0x0008, out processToken))
                return $"TOKEN_OPEN_FAILED:{Marshal.GetLastWin32Error()}";
            if (!Native.DuplicateToken(processToken, 2, out impersonationToken))
                return $"TOKEN_DUPLICATE_FAILED:{Marshal.GetLastWin32Error()}";
            if (!Native.ImpersonateLoggedOnUser(impersonationToken))
                return $"IMPERSONATE_FAILED:{Marshal.GetLastWin32Error()}";
            impersonating = true;

            library = NativeLibrary.Load("advapi32.dll");
            var querySecret =
                (delegate* unmanaged[Stdcall]<IntPtr, IntPtr*, IntPtr, IntPtr, IntPtr, int>)
                NativeLibrary.GetExport(library, "LsaQuerySecret");
            var existingStatus = querySecret(
                existingSecretHandle, null, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero);

            var attributes = new LsaObjectAttributes
            {
                Length = Marshal.SizeOf<LsaObjectAttributes>()
            };
            var policyStatus = Native.LsaOpenPolicy(
                IntPtr.Zero, ref attributes, 0, out policyHandle);
            if (policyStatus != 0 || policyHandle == IntPtr.Zero)
                return $"EXISTING_HANDLE_QUERY=0x{unchecked((uint)existingStatus):X8}; " +
                    $"IMPERSONATED_POLICY_OPEN=0x{unchecked((uint)policyStatus):X8}";

            keyPointer = Marshal.StringToHGlobalUni(CredentialSecretName);
            var key = new LsaUnicodeString
            {
                Buffer = keyPointer,
                Length = checked((ushort)(CredentialSecretName.Length * sizeof(char))),
                MaximumLength = checked((ushort)((CredentialSecretName.Length + 1) * sizeof(char)))
            };
            var openStatus = Native.LsaOpenSecret(
                policyHandle, ref key, SecretQueryValue, out secretHandle);
            if (openStatus != 0 || secretHandle == IntPtr.Zero)
                return $"EXISTING_HANDLE_QUERY=0x{unchecked((uint)existingStatus):X8}; " +
                    $"IMPERSONATED_POLICY_OPEN=0x00000000; " +
                    $"IMPERSONATED_SECRET_OPEN=0x{unchecked((uint)openStatus):X8}; " +
                    $"IMPERSONATED_SECRET_HANDLE_NONZERO={secretHandle != IntPtr.Zero}";

            var newHandleStatus = querySecret(
                secretHandle, null, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero);
            return $"EXISTING_HANDLE_QUERY=0x{unchecked((uint)existingStatus):X8}; " +
                $"IMPERSONATED_POLICY_OPEN=0x00000000; " +
                $"IMPERSONATED_SECRET_OPEN=0x00000000; " +
                $"IMPERSONATED_NEW_HANDLE_QUERY=0x{unchecked((uint)newHandleStatus):X8}; " +
                $"THREAD_IMPERSONATION=SERVICE_TOKEN_DUPLICATE; SECRET_VALUE_NOT_REQUESTED";
        }
        catch (Exception error)
        {
            return $"PROBE_FAILED:{error.GetType().Name}:{error.Message}";
        }
        finally
        {
            if (secretHandle != IntPtr.Zero)
                _ = Native.LsaClose(secretHandle);
            if (policyHandle != IntPtr.Zero)
                _ = Native.LsaClose(policyHandle);
            if (keyPointer != IntPtr.Zero)
                Marshal.FreeHGlobal(keyPointer);
            if (impersonating && !Native.RevertToSelf())
                Console.Error.WriteLine(
                    $"NATIVE_ABI_IMPERSONATION_REVERT_FAILED={Marshal.GetLastWin32Error()}");
            if (library != IntPtr.Zero)
                NativeLibrary.Free(library);
            impersonationToken?.Dispose();
            processToken?.Dispose();
        }
    }

    private static unsafe int ReportNativeLsaFailure(
        string operation, int status, delegate* unmanaged[Stdcall]<int, uint> ntStatusToWinError)
    {
        var win32 = ntStatusToWinError(status);
        Console.Error.WriteLine(
            $"NATIVE_ABI_{operation.ToUpperInvariant()}_FAILED=NTSTATUS_0x{unchecked((uint)status):X8}; WIN32={win32}");
        return 1;
    }

    internal static int RunCredentialSecretInteropProbe()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("WORKER_LSA_SECRET_INTEROP_PROBE=UNSUPPORTED_PLATFORM");
            return 3;
        }

        IntPtr policy = IntPtr.Zero;
        IntPtr secretHandle = IntPtr.Zero;
        IntPtr secretValue = IntPtr.Zero;
        IntPtr keyPointer = IntPtr.Zero;
        try
        {
            var attributes = new LsaObjectAttributes
            {
                Length = Marshal.SizeOf<LsaObjectAttributes>()
            };
            var status = Native.LsaOpenPolicy(IntPtr.Zero, ref attributes, 0, out policy);
            Console.WriteLine($"LSA_INTEROP_POLICY_OPEN_STATUS=0x{unchecked((uint)status):X8}");
            if (status != 0 || policy == IntPtr.Zero)
                return 1;

            keyPointer = Marshal.StringToHGlobalUni(CredentialSecretName);
            var key = new LsaUnicodeString
            {
                Buffer = keyPointer,
                Length = checked((ushort)(CredentialSecretName.Length * sizeof(char))),
                MaximumLength = checked((ushort)((CredentialSecretName.Length + 1) * sizeof(char)))
            };
            status = Native.LsaOpenSecret(policy, ref key, SecretQueryValue, out secretHandle);
            Console.WriteLine(
                $"LSA_INTEROP_SECRET_OPEN_STATUS=0x{unchecked((uint)status):X8}; " +
                $"HANDLE_NONZERO={secretHandle != IntPtr.Zero}");
            if (status != 0 || secretHandle == IntPtr.Zero)
                return 1;

            status = Native.LsaQuerySecret(
                secretHandle, out secretValue, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero);
            Console.WriteLine(
                $"LSA_INTEROP_SECRET_QUERY_STATUS=0x{unchecked((uint)status):X8}; " +
                $"VALUE_POINTER_NONZERO={secretValue != IntPtr.Zero}");
            if (status != 0 || secretValue == IntPtr.Zero)
                return 1;

            var value = Marshal.PtrToStructure<LsaUnicodeString>(secretValue);
            if (value.Buffer != IntPtr.Zero && value.Length > 0 &&
                value.Length <= 4096 && (value.Length & 1) == 0)
                ZeroMemory(value.Buffer, value.Length);

            Console.WriteLine("WORKER_LSA_SECRET_INTEROP_PROBE=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_LSA_SECRET_INTEROP_PROBE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
        finally
        {
            if (secretValue != IntPtr.Zero)
            {
                try
                {
                    var value = Marshal.PtrToStructure<LsaUnicodeString>(secretValue);
                    if (value.Buffer != IntPtr.Zero && value.Length > 0 &&
                        value.Length <= 4096 && (value.Length & 1) == 0)
                        ZeroMemory(value.Buffer, value.Length);
                }
                catch
                {
                    // Cleanup must not replace the diagnostic result.
                }

                _ = Native.LsaFreeMemory(secretValue);
            }
            if (keyPointer != IntPtr.Zero)
                Marshal.FreeHGlobal(keyPointer);
            if (secretHandle != IntPtr.Zero)
                _ = Native.LsaClose(secretHandle);
            if (policy != IntPtr.Zero)
                _ = Native.LsaClose(policy);
        }
    }

    internal static int RunWorkerTokenPolicySmoke()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("WORKER_TOKEN_POLICY_SMOKE=UNSUPPORTED_PLATFORM");
            return 3;
        }

        try
        {
            var workerSid = new SecurityIdentifier("S-1-5-21-111111111-222222222-333333333-1001");
            var workerPrimaryGroupSid = new SecurityIdentifier(
                workerSid.AccountDomainSid!.Value + "-" + LocalAccountPrimaryGroupRid);
            var usersSid = new SecurityIdentifier("S-1-5-32-545");
            var logonSid = new SecurityIdentifier("S-1-5-5-0-1001");
            var validGroups = new (SecurityIdentifier Sid, uint Attributes)[]
            {
                (workerPrimaryGroupSid, EnabledGroupAttributes),
                (new SecurityIdentifier("S-1-1-0"), EnabledGroupAttributes),
                (usersSid, EnabledGroupAttributes),
                (new SecurityIdentifier("S-1-5-3"), EnabledGroupAttributes),
                (new SecurityIdentifier("S-1-2-1"), EnabledGroupAttributes),
                (new SecurityIdentifier("S-1-5-11"), EnabledGroupAttributes),
                (new SecurityIdentifier("S-1-5-15"), EnabledGroupAttributes),
                (new SecurityIdentifier("S-1-5-113"), EnabledGroupAttributes),
                (new SecurityIdentifier("S-1-2-0"), EnabledGroupAttributes),
                (logonSid, LogonGroupAttributes),
                (new SecurityIdentifier("S-1-5-64-10"), EnabledGroupAttributes),
                (new SecurityIdentifier(MediumIntegritySid), IntegrityGroupAttributes)
            };

            VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid, validGroups);
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid, validGroups.Append((
                    new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null),
                    EnabledGroupAttributes)).ToArray()),
                "WORKER_TOKEN_POLICY_ADMIN_GROUP_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Where(group => !group.Sid.Equals(usersSid)).ToArray()),
                "WORKER_TOKEN_POLICY_MISSING_USERS_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Where(group => group.Sid.Value != "S-1-2-1").ToArray()),
                "WORKER_TOKEN_POLICY_MISSING_CONTEXT_GROUP_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid, validGroups.Append((
                    new SecurityIdentifier("S-1-5-4"),
                    EnabledGroupAttributes)).ToArray()),
                "WORKER_TOKEN_POLICY_UNEXPECTED_CONTEXT_GROUP_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Select(group => (
                        Sid: group.Sid,
                        Attributes: group.Sid.Value == "S-1-5-15"
                            ? GroupEnabled
                            : group.Attributes)).ToArray()),
                "WORKER_TOKEN_POLICY_CONTEXT_GROUP_ATTRIBUTES_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Append((
                        new SecurityIdentifier("S-1-5-5-0-1002"),
                        LogonGroupAttributes)).ToArray()),
                "WORKER_TOKEN_POLICY_MULTIPLE_LOGON_SIDS_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Select(group => (
                        Sid: group.Sid,
                        Attributes: group.Sid.Equals(logonSid)
                            ? GroupLogonId
                            : group.Attributes)).ToArray()),
                "WORKER_TOKEN_POLICY_LOGON_SID_ATTRIBUTES_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid,
                    new SecurityIdentifier(workerSid.AccountDomainSid!.Value + "-514"), validGroups),
                "WORKER_TOKEN_POLICY_UNEXPECTED_PRIMARY_GROUP_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid, validGroups.Append((
                    new SecurityIdentifier(workerSid.AccountDomainSid!.Value + "-515"),
                    EnabledGroupAttributes)).ToArray()),
                "WORKER_TOKEN_POLICY_EXTRA_PRIMARY_DOMAIN_GROUP_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Where(group => group.Sid.Value != MediumIntegritySid).ToArray()),
                "WORKER_TOKEN_POLICY_MISSING_INTEGRITY_GROUP_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Select(group => (
                        Sid: group.Sid,
                        Attributes: group.Sid.Value == MediumIntegritySid
                            ? GroupEnabled
                            : group.Attributes)).ToArray()),
                "WORKER_TOKEN_POLICY_INTEGRITY_GROUP_ATTRIBUTES_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerGroupPolicy(workerSid, workerPrimaryGroupSid,
                    validGroups.Append((
                        new SecurityIdentifier(MediumIntegritySid),
                        IntegrityGroupAttributes)).ToArray()),
                "WORKER_TOKEN_POLICY_DUPLICATE_INTEGRITY_GROUP_ACCEPTED");

            VerifyRestrictedSidPolicy([workerSid, usersSid], workerSid);
            ExpectPolicyRejection(
                () => VerifyRestrictedSidPolicy([
                    workerSid, usersSid,
                    new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null)
                ], workerSid),
                "WORKER_TOKEN_POLICY_EXTRA_RESTRICTING_SID_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyRestrictedSidPolicy([workerSid], workerSid),
                "WORKER_TOKEN_POLICY_INCOMPLETE_RESTRICTING_SIDS_ACCEPTED");

            var changeNotifyLuid = LookupPrivilegeLuid("SeChangeNotifyPrivilege");
            var impersonateLuid = LookupPrivilegeLuid("SeImpersonatePrivilege");
            var debugLuid = LookupPrivilegeLuid("SeDebugPrivilege");

            VerifyWorkerPrivilegePolicy(
                [new LuidAndAttributes { Luid = changeNotifyLuid, Attributes = 0 }],
                changeNotifyLuid, impersonateLuid);
            ExpectPolicyRejection(
                () => VerifyWorkerPrivilegePolicy(
                    [
                        new LuidAndAttributes { Luid = changeNotifyLuid, Attributes = 0 },
                        new LuidAndAttributes { Luid = impersonateLuid, Attributes = 0 }
                    ],
                    changeNotifyLuid, impersonateLuid),
                "WORKER_TOKEN_POLICY_IMPERSONATE_PRIVILEGE_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerPrivilegePolicy(
                    [
                        new LuidAndAttributes { Luid = changeNotifyLuid, Attributes = 0 },
                        new LuidAndAttributes { Luid = debugLuid, Attributes = 0 }
                    ],
                    changeNotifyLuid, impersonateLuid),
                "WORKER_TOKEN_POLICY_DEBUG_PRIVILEGE_ACCEPTED");
            ExpectPolicyRejection(
                () => VerifyWorkerPrivilegePolicy([], changeNotifyLuid, impersonateLuid),
                "WORKER_TOKEN_POLICY_EMPTY_PRIVILEGE_SET_ACCEPTED");

            VerifyWorkerIntegrity(new SecurityIdentifier(MediumIntegritySid));
            ExpectPolicyRejection(
                () => VerifyWorkerIntegrity(new SecurityIdentifier("S-1-16-12288")),
                "WORKER_TOKEN_POLICY_HIGH_INTEGRITY_ACCEPTED");

            Console.WriteLine("WORKER_TOKEN_AUTHORIZATION_GROUPS=PASS");
            Console.WriteLine("WORKER_TOKEN_CONTEXT_GROUPS=PASS");
            Console.WriteLine("WORKER_TOKEN_LOGON_SID=PASS");
            Console.WriteLine("WORKER_TOKEN_INTEGRITY_GROUP=PASS");
            Console.WriteLine("WORKER_TOKEN_RESTRICTING_SIDS_EXACT=PASS");
            Console.WriteLine("WORKER_TOKEN_PRIVILEGE_ALLOWLIST=PASS");
            Console.WriteLine("WORKER_TOKEN_MEDIUM_INTEGRITY=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_TOKEN_POLICY_SMOKE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
    }

    private static void ExpectPolicyRejection(Action action, string acceptedFailureCode)
    {
        try
        {
            action();
        }
        catch (UnauthorizedAccessException)
        {
            return;
        }

        throw new InvalidOperationException(acceptedFailureCode);
    }

    internal static int RunWorkerTokenAccessProbe()
    {
        try
        {
            var manifest = WindowsDeploymentTrustLoader.LoadAndVerify();
            Console.WriteLine("WORKER_ACCESS_PROBE_DEPLOYMENT_TRUST=PASS");

            var supervisorPreflight = WindowsWorkerLaunchPreflight.InspectCurrentProcessToken();
            if (!supervisorPreflight.IsAllowed)
                throw new UnauthorizedAccessException(supervisorPreflight.ErrorCode);
            Console.WriteLine("WORKER_ACCESS_PROBE_SUPERVISOR_TOKEN=PASS");

            using var workerToken = AcquireRestrictedPrimaryToken(emitDiagnostics: true);
            Console.WriteLine("WORKER_ACCESS_PROBE_RESTRICTED_TOKEN=PASS");
            WriteWorkerPrivilegeDiagnostics(workerToken);

            if (!Native.DuplicateToken(workerToken, 2, out var impersonationToken))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(),
                    "Could not duplicate the restricted Worker token for AccessCheck.");

            using (impersonationToken)
            {
                Console.WriteLine("WORKER_ACCESS_CHECK_SCOPE=RESTRICTED_TOKEN_DACL_CHECK; PATH_TRAVERSE_PRIVILEGE_AND_MIC_REPORTED_SEPARATELY");
                var targets = new List<(string Path, bool IsDirectory)>();
                var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

                void Add(string path, bool isDirectory)
                {
                    if (string.IsNullOrWhiteSpace(path) ||
                        !Path.IsPathFullyQualified(path) ||
                        !seen.Add(Path.GetFullPath(path)))
                        return;
                    targets.Add((Path.GetFullPath(path), isDirectory));
                }

                void AddDirectoryChain(string path)
                {
                    DirectoryInfo? current = new(Path.GetFullPath(path));
                    while (current is not null)
                    {
                        Add(current.FullName, true);
                        current = current.Parent;
                    }
                }

                AddDirectoryChain(Path.GetDirectoryName(manifest.NodeExecutablePath)
                    ?? throw new InvalidOperationException("NODE_DIRECTORY_MISSING"));
                Add(manifest.NodeExecutablePath, false);

                var windowsDirectory = Environment.GetFolderPath(Environment.SpecialFolder.Windows);
                var system32 = Path.Combine(windowsDirectory, "System32");
                AddDirectoryChain(system32);
                Add(Path.Combine(system32, "ntdll.dll"), false);
                Add(Path.Combine(system32, "KernelBase.dll"), false);

                AddDirectoryChain(manifest.WorkingDirectory);
                AddDirectoryChain(Path.GetDirectoryName(manifest.WorkerBundlePath)
                    ?? throw new InvalidOperationException("WORKER_BUNDLE_DIRECTORY_MISSING"));
                Add(manifest.WorkerBundlePath, false);

                AddDirectoryChain(Path.GetDirectoryName(manifest.ConfigPath)
                    ?? throw new InvalidOperationException("WORKER_CONFIG_DIRECTORY_MISSING"));
                Add(manifest.ConfigPath, false);

                foreach (var target in targets)
                {
                    WriteWorkerPathDaclAccessCheck(
                        impersonationToken, target.Path, target.IsDirectory);
                    WriteWorkerPathMandatoryLabel(target.Path);
                }
            }

            Console.WriteLine("WORKER_TOKEN_ACCESS_PROBE=COMPLETE");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_TOKEN_ACCESS_PROBE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
    }


    internal static int RunUser32DaclDiagnosticProbe()
    {
        var failures = 0;
        try
        {
            EnsureWindows();
            using var workerToken = AcquireRestrictedPrimaryToken(emitDiagnostics: true);
            if (workerToken.IsInvalid || workerToken.IsClosed)
                throw new UnauthorizedAccessException("WORKER_PRIMARY_TOKEN_INVALID");

            if (!Native.DuplicateToken(workerToken, 2, out var impersonationToken))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "Could not duplicate the restricted Worker token for USEROBJECT AccessCheck.");

            using (impersonationToken)
            {
                var station = Native.GetProcessWindowStation();
                var desktop = Native.GetThreadDesktop(Native.GetCurrentThreadId());
                Console.WriteLine("USER32_DIAGNOSTIC_SCOPE=READ_ONLY_CURRENT_USER_OBJECT_DACL");
                Console.WriteLine("USER32_DIAGNOSTIC_INTERPRETATION=ACCESSCHECK_IS_NOT_PROOF_OF_USER32_INITIALIZATION");
                if (station == IntPtr.Zero)
                {
                    Console.WriteLine($"USER32_WINDOW_STATION=INDETERMINATE;WIN32_ERROR={Marshal.GetLastWin32Error()}");
                    failures++;
                }
                else if (!WriteUserObjectDaclAccessCheck(
                    impersonationToken, station, "WINDOW_STATION",
                    new GenericMapping
                    {
                        // Interactive WinSta0 mapping from the documented WINSTA rights.
                        GenericRead = 0x00020303,
                        GenericWrite = 0x0002001C,
                        GenericExecute = 0x00020060,
                        GenericAll = 0x000F037F
                    }))
                    failures++;

                if (desktop == IntPtr.Zero)
                {
                    Console.WriteLine($"USER32_DESKTOP=INDETERMINATE;WIN32_ERROR={Marshal.GetLastWin32Error()}");
                    failures++;
                }
                else if (!WriteUserObjectDaclAccessCheck(
                    impersonationToken, desktop, "DESKTOP",
                    new GenericMapping
                    {
                        GenericRead = 0x00020041,
                        GenericWrite = 0x000200BE,
                        GenericExecute = 0x00020100,
                        GenericAll = 0x000F01FF
                    }))
                    failures++;
            }

            Console.WriteLine($"USER32_DACL_DIAGNOSTIC={(failures == 0 ? "COMPLETE" : "INDETERMINATE")}");
            return failures == 0 ? 0 : 2;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"USER32_DACL_DIAGNOSTIC=INDETERMINATE:{error.GetType().Name}:{error.Message}");
            return 2;
        }
    }

    private static bool WriteUserObjectDaclAccessCheck(
        SafeKernelHandle impersonationToken, IntPtr userObject,
        string objectType, GenericMapping mapping)
    {
        var objectName = ReadUserObjectName(userObject);
        var securityInformation = 0x00000007u;
        uint requiredLength = 0;
        _ = Native.GetUserObjectSecurity(
            userObject, ref securityInformation, IntPtr.Zero, 0, out requiredLength);
        var queryError = Marshal.GetLastWin32Error();
        if (requiredLength == 0)
        {
            Console.WriteLine($"USER32_OBJECT={objectType};NAME={objectName};RESULT=INDETERMINATE;SECURITY_QUERY_ERROR={queryError}");
            return false;
        }

        var descriptor = Marshal.AllocHGlobal(checked((int)requiredLength));
        IntPtr sddlPointer = IntPtr.Zero;
        IntPtr privilegeSet = IntPtr.Zero;
        try
        {
            if (!Native.GetUserObjectSecurity(
                userObject, ref securityInformation, descriptor, requiredLength, out _))
            {
                var error = Marshal.GetLastWin32Error();
                Console.WriteLine($"USER32_OBJECT={objectType};NAME={objectName};RESULT=INDETERMINATE;SECURITY_QUERY_ERROR={error}");
                return false;
            }

            if (Native.ConvertSecurityDescriptorToStringSecurityDescriptorW(
                descriptor, 1, securityInformation,
                out sddlPointer, out var sddlLength))
            {
                var sddl = Marshal.PtrToStringUni(sddlPointer, checked((int)sddlLength))
                    ?? string.Empty;
                Console.WriteLine($"USER32_OBJECT={objectType};NAME={objectName};SDDL={sddl.TrimEnd('\0')}");
            }
            else
            {
                Console.WriteLine($"USER32_OBJECT={objectType};NAME={objectName};SDDL_FORMAT_ERROR={Marshal.GetLastWin32Error()}");
            }

            privilegeSet = Marshal.AllocHGlobal(4096);
            if (!TryUserObjectAccessCheck(
                descriptor, impersonationToken, 0x02000000, ref mapping,
                privilegeSet, out var grantedAccess, out var accessStatus, out var accessError))
            {
                Console.WriteLine($"USER32_OBJECT={objectType};NAME={objectName};RESULT=INDETERMINATE;ACCESSCHECK_ERROR={accessError}");
                return false;
            }

            Console.WriteLine(
                $"USER32_OBJECT={objectType};NAME={objectName};RESULT={(accessStatus ? "GRANTED" : "DENIED")};GRANTED=0x{grantedAccess:X8};REQUESTED=MAXIMUM_ALLOWED");

            (string Name, uint Mask)[] rights = objectType == "WINDOW_STATION"
                ?
                [
                    ("WINSTA_ENUMDESKTOPS", 0x00000001),
                    ("WINSTA_READATTRIBUTES", 0x00000002),
                    ("WINSTA_ACCESSCLIPBOARD", 0x00000004),
                    ("WINSTA_CREATEDESKTOP", 0x00000008),
                    ("WINSTA_WRITEATTRIBUTES", 0x00000010),
                    ("WINSTA_ACCESSGLOBALATOMS", 0x00000020),
                    ("WINSTA_EXITWINDOWS", 0x00000040),
                    ("WINSTA_ENUMERATE", 0x00000100),
                    ("WINSTA_READSCREEN", 0x00000200),
                    ("DELETE", 0x00010000),
                    ("READ_CONTROL", 0x00020000),
                    ("WRITE_DAC", 0x00040000),
                    ("WRITE_OWNER", 0x00080000)
                ]
                :
                [
                    ("DESKTOP_READOBJECTS", 0x00000001),
                    ("DESKTOP_CREATEWINDOW", 0x00000002),
                    ("DESKTOP_CREATEMENU", 0x00000004),
                    ("DESKTOP_HOOKCONTROL", 0x00000008),
                    ("DESKTOP_JOURNALRECORD", 0x00000010),
                    ("DESKTOP_JOURNALPLAYBACK", 0x00000020),
                    ("DESKTOP_ENUMERATE", 0x00000040),
                    ("DESKTOP_WRITEOBJECTS", 0x00000080),
                    ("DESKTOP_SWITCHDESKTOP", 0x00000100),
                    ("DELETE", 0x00010000),
                    ("READ_CONTROL", 0x00020000),
                    ("WRITE_DAC", 0x00040000),
                    ("WRITE_OWNER", 0x00080000)
                ];

            var rightsResults = new List<string>(rights.Length);
            foreach (var right in rights)
            {
                if (!TryUserObjectAccessCheck(
                    descriptor, impersonationToken, right.Mask, ref mapping,
                    privilegeSet, out var rightGranted, out var rightAllowed, out var rightError))
                {
                    Console.WriteLine(
                        $"USER32_OBJECT={objectType};NAME={objectName};RIGHT={right.Name};RESULT=INDETERMINATE;ACCESSCHECK_ERROR={rightError}");
                    return false;
                }

                rightsResults.Add(
                    $"{right.Name}={(rightAllowed && (rightGranted & right.Mask) == right.Mask ? "GRANTED" : "DENIED")}");
            }

            Console.WriteLine(
                $"USER32_OBJECT={objectType};NAME={objectName};INDIVIDUAL_RIGHTS={string.Join(",", rightsResults)}");
            return true;
        }
        finally
        {
            if (privilegeSet != IntPtr.Zero)
                Marshal.FreeHGlobal(privilegeSet);
            if (sddlPointer != IntPtr.Zero)
                Native.LocalFree(sddlPointer);
            Marshal.FreeHGlobal(descriptor);
        }
    }

    private static bool TryUserObjectAccessCheck(
        IntPtr descriptor, SafeKernelHandle impersonationToken, uint desiredAccess,
        ref GenericMapping mapping, IntPtr privilegeSet,
        out uint grantedAccess, out bool accessStatus, out int error)
    {
        var privilegeSetLength = 4096;
        var succeeded = Native.AccessCheck(
            descriptor, impersonationToken, desiredAccess, ref mapping,
            privilegeSet, ref privilegeSetLength, out grantedAccess, out accessStatus);
        error = succeeded ? 0 : Marshal.GetLastWin32Error();
        return succeeded;
    }

    private static string ReadUserObjectName(IntPtr userObject)
    {
        const int userObjectName = 2;
        _ = Native.GetUserObjectInformationW(
            userObject, userObjectName, IntPtr.Zero, 0, out var requiredLength);
        if (requiredLength == 0)
            return $"UNAVAILABLE:{Marshal.GetLastWin32Error()}";

        var buffer = Marshal.AllocHGlobal(checked((int)requiredLength));
        try
        {
            if (!Native.GetUserObjectInformationW(
                userObject, userObjectName, buffer, requiredLength, out _))
                return $"UNAVAILABLE:{Marshal.GetLastWin32Error()}";
            return Marshal.PtrToStringUni(buffer) ?? "EMPTY";
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void WriteWorkerPrivilegeDiagnostics(SafeKernelHandle token)
    {
        var changeNotifyLuid = LookupPrivilegeLuid("SeChangeNotifyPrivilege");
        var buffer = ReadTokenInformation(token, TokenPrivileges);
        try
        {
            var count = Marshal.ReadInt32(buffer);
            var entrySize = Marshal.SizeOf<LuidAndAttributes>();
            var found = false;
            for (var index = 0; index < count; index++)
            {
                var entry = Marshal.PtrToStructure<LuidAndAttributes>(
                    IntPtr.Add(buffer, sizeof(uint) + index * entrySize));
                if (!entry.Luid.Equals(changeNotifyLuid))
                    continue;

                found = true;
                var enabled = (entry.Attributes & 0x00000002) != 0;
                Console.WriteLine(
                    $"WORKER_TOKEN_SE_CHANGE_NOTIFY=PRESENT;ATTRIBUTES=0x{entry.Attributes:X8};ENABLED={enabled}");
            }

            if (!found)
                Console.WriteLine("WORKER_TOKEN_SE_CHANGE_NOTIFY=MISSING");
            Console.WriteLine($"WORKER_TOKEN_PRIVILEGE_COUNT={count}");
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void WriteWorkerPathDaclAccessCheck(
        SafeKernelHandle impersonationToken, string path, bool isDirectory)
    {
        var error = Native.GetNamedSecurityInfoW(
            path, 1, 0x00000007,
            out _, out _, out _, out _, out var securityDescriptor);
        if (error != 0)
        {
            Console.WriteLine(
                $"WORKER_PATH_DACL;PATH={path};QUERY_ERROR={error}");
            return;
        }

        try
        {
            var mapping = new GenericMapping
            {
                GenericRead = 0x00120089,
                GenericWrite = 0x00120116,
                GenericExecute = 0x001200A0,
                GenericAll = 0x001F01FF
            };

            if (isDirectory)
            {
                WriteWorkerAccessCheck(
                    impersonationToken, securityDescriptor, path,
                    "DIRECTORY_READ_LIST", 0x00120089, ref mapping);
                WriteWorkerAccessCheck(
                    impersonationToken, securityDescriptor, path,
                    "DIRECTORY_TRAVERSE", 0x001200A0, ref mapping);
            }
            else
            {
                WriteWorkerAccessCheck(
                    impersonationToken, securityDescriptor, path,
                    "FILE_READ", 0x00120089, ref mapping);
                var extension = Path.GetExtension(path);
                if (StringComparer.OrdinalIgnoreCase.Equals(extension, ".exe") ||
                    StringComparer.OrdinalIgnoreCase.Equals(extension, ".dll"))
                {
                    WriteWorkerAccessCheck(
                        impersonationToken, securityDescriptor, path,
                        "IMAGE_EXECUTE", 0x001200A0, ref mapping);
                }
            }
        }
        finally
        {
            Native.LocalFree(securityDescriptor);
        }
    }

    private static void WriteWorkerAccessCheck(
        SafeKernelHandle impersonationToken,
        IntPtr securityDescriptor,
        string path,
        string operation,
        uint desiredAccess,
        ref GenericMapping mapping)
    {
        var privilegeSetLength = 4096;
        var privilegeSet = Marshal.AllocHGlobal(privilegeSetLength);
        try
        {
            var apiSuccess = Native.AccessCheck(
                securityDescriptor, impersonationToken, desiredAccess,
                ref mapping, privilegeSet, ref privilegeSetLength,
                out var grantedAccess, out var accessStatus);

            if (!apiSuccess)
            {
                var error = Marshal.GetLastWin32Error();
                Console.WriteLine(
                    $"WORKER_ACCESS_CHECK;OP={operation};PATH={path};API_ERROR={error};PRIVILEGE_SET_LENGTH={privilegeSetLength}");
                return;
            }

            Console.WriteLine(
                $"WORKER_ACCESS_CHECK;OP={operation};PATH={path};ALLOWED={accessStatus};GRANTED=0x{grantedAccess:X8};REQUESTED=0x{desiredAccess:X8}");
        }
        finally
        {
            Marshal.FreeHGlobal(privilegeSet);
        }
    }

    private static void WriteWorkerPathMandatoryLabel(string path)
    {
        var error = Native.GetNamedSecurityInfoW(
            path, 1, 0x00000010,
            out _, out _, out _, out _, out var securityDescriptor);
        if (error != 0)
        {
            Console.WriteLine($"WORKER_PATH_MIC;PATH={path};QUERY_ERROR={error}");
            return;
        }

        IntPtr sddlPointer = IntPtr.Zero;
        try
        {
            if (!Native.ConvertSecurityDescriptorToStringSecurityDescriptorW(
                    securityDescriptor, 1, 0x00000010,
                    out sddlPointer, out var length))
            {
                Console.WriteLine(
                    $"WORKER_PATH_MIC;PATH={path};FORMAT_ERROR={Marshal.GetLastWin32Error()}");
                return;
            }

            var sddl = Marshal.PtrToStringUni(sddlPointer, checked((int)length))
                ?? string.Empty;
            Console.WriteLine(
                $"WORKER_PATH_MIC;PATH={path};SDDL={(string.IsNullOrEmpty(sddl) ? "NONE" : sddl.TrimEnd('\0'))}");
        }
        finally
        {
            if (sddlPointer != IntPtr.Zero)
                Native.LocalFree(sddlPointer);
            Native.LocalFree(securityDescriptor);
        }
    }

    internal static void VerifyDiagnosticProbeDaclAccess(
        SafeKernelHandle primaryToken, string probePath)
    {
        ArgumentNullException.ThrowIfNull(primaryToken);
        ArgumentException.ThrowIfNullOrWhiteSpace(probePath);
        if (primaryToken.IsInvalid || primaryToken.IsClosed)
            throw new ArgumentException("A valid Worker primary token is required.", nameof(primaryToken));

        if (!Native.DuplicateToken(primaryToken, 2, out var impersonationToken))
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "Could not duplicate Worker token for diagnostic probe AccessCheck.");

        using (impersonationToken)
        {
            var fullPath = Path.GetFullPath(probePath);
            var file = new FileInfo(fullPath);
            if (!file.Exists || (file.Attributes & FileAttributes.ReparsePoint) != 0)
                throw new FileNotFoundException("WORKER_PROBE_FILE_MISSING_OR_REPARSE_POINT", fullPath);

            var directories = new List<string>();
            var directory = file.Directory;
            while (directory is not null)
            {
                if ((directory.Attributes & FileAttributes.ReparsePoint) != 0)
                    throw new InvalidDataException("WORKER_PROBE_DIRECTORY_REPARSE_POINT:" + directory.FullName);
                directories.Add(directory.FullName);
                directory = directory.Parent;
            }

            var mapping = new GenericMapping
            {
                GenericRead = 0x00120089,
                GenericWrite = 0x00120116,
                GenericExecute = 0x001200A0,
                GenericAll = 0x001F01FF
            };

            foreach (var path in directories)
            {
                VerifyDiagnosticObjectAccess(impersonationToken, path,
                    0x001200A0, ref mapping, "DIRECTORY_TRAVERSE");
                VerifyDiagnosticObjectMandatoryLabel(impersonationToken, path,
                    0x001200A0, "DIRECTORY_TRAVERSE");
            }

            VerifyDiagnosticObjectAccess(impersonationToken, fullPath,
                0x00120089, ref mapping, "FILE_READ");
            VerifyDiagnosticObjectMandatoryLabel(impersonationToken, fullPath,
                0x00120089, "FILE_READ");
            VerifyDiagnosticObjectAccess(impersonationToken, fullPath,
                0x001200A0, ref mapping, "IMAGE_EXECUTE");
            VerifyDiagnosticObjectMandatoryLabel(impersonationToken, fullPath,
                0x001200A0, "IMAGE_EXECUTE");
        }
    }

    private static void VerifyDiagnosticObjectMandatoryLabel(
        SafeKernelHandle impersonationToken,
        string path,
        uint desiredAccess,
        string operation)
    {
        const uint securityInformationLabel = 0x00000010;
        const uint noReadUp = 0x00000002;
        const uint noExecuteUp = 0x00000004;
        const uint workerIntegrityRid = 8192;

        var error = Native.GetNamedSecurityInfoW(
            path, 1, securityInformationLabel,
            out _, out _, out _, out _, out var securityDescriptor);
        if (error != 0)
            throw new Win32Exception(unchecked((int)error),
                "WORKER_PROBE_MIC_QUERY_FAILED:" + operation + ":" + path);

        IntPtr sddlPointer = IntPtr.Zero;
        try
        {
            if (!Native.ConvertSecurityDescriptorToStringSecurityDescriptorW(
                    securityDescriptor, 1, securityInformationLabel,
                    out sddlPointer, out var length))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "WORKER_PROBE_MIC_FORMAT_FAILED:" + operation + ":" + path);

            var sddl = Marshal.PtrToStringUni(sddlPointer, checked((int)length))
                ?? throw new InvalidDataException("WORKER_PROBE_MIC_SDDL_EMPTY:" + path);
            var requiresReadUp = StringComparer.Ordinal.Equals(operation, "FILE_READ");
            var requiresExecuteUp = operation is "DIRECTORY_TRAVERSE" or "IMAGE_EXECUTE";
            if (!requiresReadUp && !requiresExecuteUp)
                throw new InvalidDataException("WORKER_PROBE_MIC_OPERATION_UNSUPPORTED:" + operation);

            var marker = sddl.IndexOf("(ML;", StringComparison.Ordinal);
            if (marker < 0)
            {
                // Windows treats an object without an explicit integrity label as
                // Medium integrity with the default No-Write-Up policy.
                // These diagnostic operations are read/traverse/execute, so that
                // implicit policy does not deny them for the Medium Worker token.
                if (sddl.Contains('('))
                    throw new InvalidDataException("WORKER_PROBE_MIC_SDDL_UNEXPECTED_ACE:" + path);
                Console.WriteLine(
                    "USER32_STAGE2_WORKER_MIC_ACCESS=PASS;OP=" + operation +
                    ";OBJECT_IL=" + workerIntegrityRid +
                    ";WORKER_IL=" + workerIntegrityRid +
                    ";POLICY=0x00000001;LABEL=IMPLICIT_MEDIUM");
                return;
            }
            if (sddl.IndexOf("(ML;", marker + 1, StringComparison.Ordinal) >= 0)
                throw new InvalidDataException("WORKER_PROBE_MIC_LABEL_AMBIGUOUS:" + path);
            var end = sddl.IndexOf(')', marker);
            if (end < 0)
                throw new InvalidDataException("WORKER_PROBE_MIC_LABEL_MALFORMED:" + path);

            var fields = sddl[(marker + 1)..end].Split(';');
            if (fields.Length != 6 || !StringComparer.Ordinal.Equals(fields[0], "ML"))
                throw new InvalidDataException("WORKER_PROBE_MIC_LABEL_MALFORMED:" + path);

            var policy = ParseMandatoryLabelPolicy(fields[2], path);
            var integrityRid = ParseMandatoryIntegrityRid(fields[5], path);
            var higherIntegrity = integrityRid > workerIntegrityRid;
            var deniedByMic = higherIntegrity &&
                ((requiresReadUp && (policy & noReadUp) != 0) ||
                 (requiresExecuteUp && (policy & noExecuteUp) != 0));
            if (deniedByMic)
                throw new UnauthorizedAccessException(
                    "WORKER_PROBE_MIC_ACCESS_DENIED:" + operation +
                    ";OBJECT_IL=" + integrityRid +
                    ";WORKER_IL=" + workerIntegrityRid +
                    ";POLICY=0x" + policy.ToString("X8"));

            Console.WriteLine(
                "USER32_STAGE2_WORKER_MIC_ACCESS=PASS;OP=" + operation +
                ";OBJECT_IL=" + integrityRid +
                ";WORKER_IL=" + workerIntegrityRid +
                ";POLICY=0x" + policy.ToString("X8"));
        }
        finally
        {
            if (sddlPointer != IntPtr.Zero)
                Native.LocalFree(sddlPointer);
            Native.LocalFree(securityDescriptor);
        }
    }

    private static uint ParseMandatoryLabelPolicy(string rights, string path)
    {
        if (rights.Length == 0)
            return 0;
        if (rights.StartsWith("0x", StringComparison.OrdinalIgnoreCase) &&
            uint.TryParse(rights.AsSpan(2), System.Globalization.NumberStyles.HexNumber,
                System.Globalization.CultureInfo.InvariantCulture, out var numericPolicy))
        {
            if ((numericPolicy & ~0x00000007u) != 0)
                throw new InvalidDataException("WORKER_PROBE_MIC_POLICY_UNSUPPORTED:" + path);
            return numericPolicy;
        }

        uint policy = 0;
        if ((rights.Length & 1) != 0)
            throw new InvalidDataException("WORKER_PROBE_MIC_POLICY_MALFORMED:" + path);
        for (var index = 0; index < rights.Length; index += 2)
        {
            var flag = rights.Substring(index, 2);
            policy |= flag switch
            {
                "NW" => 0x00000001u,
                "NR" => 0x00000002u,
                "NX" => 0x00000004u,
                _ => throw new InvalidDataException("WORKER_PROBE_MIC_POLICY_UNSUPPORTED:" + path)
            };
        }
        return policy;
    }

    private static uint ParseMandatoryIntegrityRid(string sid, string path) =>
        sid switch
        {
            "LW" => 4096,
            "ME" => 8192,
            "HI" => 12288,
            "SI" => 16384,
            _ when sid.StartsWith("S-1-16-", StringComparison.Ordinal) &&
                   uint.TryParse(sid.AsSpan(7), out var rid) => rid,
            _ => throw new InvalidDataException("WORKER_PROBE_MIC_INTEGRITY_SID_UNSUPPORTED:" + path)
        };

    private static void VerifyDiagnosticObjectAccess(
        SafeKernelHandle impersonationToken,
        string path,
        uint desiredAccess,
        ref GenericMapping mapping,
        string operation)
    {
        var error = Native.GetNamedSecurityInfoW(
            path, 1, 0x00000007,
            out _, out _, out _, out _, out var securityDescriptor);
        if (error != 0)
            throw new Win32Exception(unchecked((int)error),
                "WORKER_PROBE_DACL_QUERY_FAILED:" + operation + ":" + path);

        try
        {
            var privilegeSetLength = 4096;
            var privilegeSet = Marshal.AllocHGlobal(privilegeSetLength);
            try
            {
                if (!Native.AccessCheck(
                        securityDescriptor, impersonationToken, desiredAccess,
                        ref mapping, privilegeSet, ref privilegeSetLength,
                        out var grantedAccess, out var accessStatus))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "WORKER_PROBE_ACCESSCHECK_API_FAILED:" + operation + ":" + path);
                if (!accessStatus || (grantedAccess & desiredAccess) != desiredAccess)
                    throw new UnauthorizedAccessException(
                        "WORKER_PROBE_ACCESS_DENIED:" + operation + ":" + path +
                        ";GRANTED=0x" + grantedAccess.ToString("X8") +
                        ";REQUESTED=0x" + desiredAccess.ToString("X8"));
                Console.WriteLine(
                    "USER32_STAGE2_WORKER_DACL_ACCESS=PASS;OP=" + operation + ";PATH=" + path);
            }
            finally
            {
                Marshal.FreeHGlobal(privilegeSet);
            }
        }
        finally
        {
            Native.LocalFree(securityDescriptor);
        }
    }

    internal static int RunTokenAcquisitionProbe()
    {
        try
        {
            using (var token = AcquireRestrictedPrimaryToken(emitDiagnostics: true))
            {
                if (token.IsInvalid || token.IsClosed)
                    throw new UnauthorizedAccessException("WORKER_PRIMARY_TOKEN_INVALID");
            }

            Console.WriteLine("WORKER_CREDENTIAL_DPAPI_READ=PASS");
            Console.WriteLine("WORKER_LOGON_BATCH=PASS");
            Console.WriteLine("WORKER_TOKEN_GROUP_POLICY=PASS");
            Console.WriteLine("WORKER_TOKEN_RESTRICTED_SID_POLICY=PASS");
            Console.WriteLine("WORKER_TOKEN_PRIVILEGE_POLICY=PASS");
            Console.WriteLine("WORKER_TOKEN_INTEGRITY_POLICY=PASS");
            Console.WriteLine("WORKER_TOKEN_HANDLE_CLOSED=PASS");
            Console.WriteLine("WORKER_TOKEN_ONLY_PROBE=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_TOKEN_ONLY_PROBE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
    }

    internal static SafeKernelHandle AcquireRestrictedPrimaryToken(bool emitDiagnostics = false)
    {
        EnsureWindows();
        var expectedSid = ResolveWorkerSid();
        using var sourceToken = LogonWorker();
        VerifyWorkerIdentityAndGroups(sourceToken, expectedSid, emitDiagnostics);

        if (!Native.ConvertStringSidToSidW(expectedSid.Value, out var workerRestrictingSid))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "Could not allocate the worker restricting SID.");
        if (!Native.ConvertStringSidToSidW("S-1-5-32-545", out var usersRestrictingSid))
        {
            Native.LocalFree(workerRestrictingSid);
            throw new Win32Exception(Marshal.GetLastWin32Error(), "Could not allocate the Users restricting SID.");
        }
        try
        {
            var privilegesToDelete = ReadPrivilegesToDelete(sourceToken);
            var entrySize = Marshal.SizeOf<SidAndAttributes>();
            var privilegeSize = Marshal.SizeOf<LuidAndAttributes>();
            var sidBuffer = Marshal.AllocHGlobal(entrySize * 2);
            var privilegeBuffer = IntPtr.Zero;
            try
            {
                if (privilegesToDelete.Count > 0)
                    privilegeBuffer = Marshal.AllocHGlobal(privilegeSize * privilegesToDelete.Count);

                Marshal.StructureToPtr(
                    new SidAndAttributes { Sid = workerRestrictingSid, Attributes = 0 },
                    sidBuffer, false);
                Marshal.StructureToPtr(
                    new SidAndAttributes { Sid = usersRestrictingSid, Attributes = 0 },
                    IntPtr.Add(sidBuffer, entrySize), false);
                for (var index = 0; index < privilegesToDelete.Count; index++)
                    Marshal.StructureToPtr(privilegesToDelete[index],
                        IntPtr.Add(privilegeBuffer, index * privilegeSize), false);

                if (!Native.CreateRestrictedToken(sourceToken, 0,
                        0, IntPtr.Zero, checked((uint)privilegesToDelete.Count),
                        privilegeBuffer, 2, sidBuffer, out var restrictedToken))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "CreateRestrictedToken failed for the worker account.");

                try
                {
                    SetMediumIntegrity(restrictedToken);
                    VerifyRestrictedToken(restrictedToken, expectedSid);
                    return restrictedToken;
                }
                catch
                {
                    restrictedToken.Dispose();
                    throw;
                }
            }
            finally
            {
                if (privilegeBuffer != IntPtr.Zero) Marshal.FreeHGlobal(privilegeBuffer);
                Marshal.FreeHGlobal(sidBuffer);
            }
        }
        finally
        {
            Native.LocalFree(workerRestrictingSid);
            Native.LocalFree(usersRestrictingSid);
        }
    }

    internal static void VerifyPrimaryToken(SafeKernelHandle primaryToken)
    {
        ArgumentNullException.ThrowIfNull(primaryToken);
        EnsureWindows();
        if (primaryToken.IsInvalid || primaryToken.IsClosed)
            throw new ArgumentException("A valid Worker primary token is required.", nameof(primaryToken));
        if (ReadTokenInt32(primaryToken, TokenType) != 1)
            throw new UnauthorizedAccessException("WORKER_TOKEN_NOT_PRIMARY");

        var expectedSid = ResolveWorkerSid();
        VerifyWorkerIdentityAndGroups(primaryToken, expectedSid);
        VerifyRestrictedToken(primaryToken, expectedSid);
    }

    internal static (string UserSid, string LogonSid) ReadVerifiedPrimaryTokenIdentity(
        SafeKernelHandle primaryToken)
    {
        VerifyPrimaryToken(primaryToken);
        var userSid = ReadFirstSid(primaryToken, TokenUser).Value;
        var logonSids = ReadSidAndAttributes(primaryToken, TokenGroups)
            .Where(group => (group.Attributes & GroupLogonId) == GroupLogonId)
            .Select(group => group.Sid.Value)
            .ToArray();
        if (logonSids.Length != 1 ||
            !logonSids[0].StartsWith("S-1-5-5-", StringComparison.Ordinal))
            throw new UnauthorizedAccessException("WORKER_TOKEN_LOGON_SID_NOT_UNIQUE");
        return (userSid, logonSids[0]);
    }

    internal static SecurityIdentifier ResolveWorkerSidForPublication() => ResolveWorkerSid();

    private static SecurityIdentifier ResolveWorkerSid()
    {
        try
        {
            return (SecurityIdentifier)new NTAccount(
                $@"{Environment.MachineName}\{WorkerAccount}").Translate(typeof(SecurityIdentifier));
        }
        catch (IdentityNotMappedException error)
        {
            throw new UnauthorizedAccessException(
                "WORKER_ACCOUNT_NOT_PROVISIONED: MysticLotteryWorker", error);
        }
    }

    private static SafeKernelHandle LogonWorker()
    {
        var passwordBytes = WindowsWorkerCredentialStore.ReadPasswordBytes();
        IntPtr password = IntPtr.Zero;
        try
        {
            password = Marshal.AllocHGlobal(passwordBytes.Length + sizeof(char));
            Marshal.Copy(passwordBytes, 0, password, passwordBytes.Length);
            Marshal.WriteInt16(password, passwordBytes.Length, 0);

            if (!Native.LogonUserW(WorkerAccount, ".", password,
                    Logon32LogonBatch, Logon32ProviderDefault, out var token))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "LogonUserW(LOGON32_LOGON_BATCH) failed for the worker account.");

            return token;
        }
        finally
        {
            if (password != IntPtr.Zero)
            {
                ZeroMemory(password, passwordBytes.Length + sizeof(char));
                Marshal.FreeHGlobal(password);
            }
            CryptographicOperations.ZeroMemory(passwordBytes);
        }
    }

    private static string ProbeMaximumAllowedSecretQuery(
        IntPtr policy, ref LsaUnicodeString secretName)
    {
        IntPtr probeHandle = IntPtr.Zero;
        IntPtr probeValue = IntPtr.Zero;
        var openStatus = unchecked((int)0xFFFFFFFF);
        var queryStatus = unchecked((int)0xFFFFFFFF);
        var valueReturned = false;
        try
        {
            openStatus = Native.LsaOpenSecret(
                policy, ref secretName, MaximumAllowed, out probeHandle);
            if (openStatus != 0 || probeHandle == IntPtr.Zero)
                return $"LSA_MAXIMUM_ALLOWED_OPEN_STATUS=0x{unchecked((uint)openStatus):X8}; " +
                    $"LSA_MAXIMUM_ALLOWED_HANDLE_NONZERO={probeHandle != IntPtr.Zero}";

            queryStatus = Native.LsaQuerySecret(
                probeHandle, out probeValue, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero);
            valueReturned = probeValue != IntPtr.Zero;
            return $"LSA_MAXIMUM_ALLOWED_OPEN_STATUS=0x{unchecked((uint)openStatus):X8}; " +
                $"LSA_MAXIMUM_ALLOWED_REQUESTED_ACCESS=0x{MaximumAllowed:X8}; " +
                $"LSA_MAXIMUM_ALLOWED_HANDLE_NONZERO=True; " +
                $"LSA_MAXIMUM_ALLOWED_QUERY_STATUS=0x{unchecked((uint)queryStatus):X8}; " +
                $"LSA_MAXIMUM_ALLOWED_VALUE_RETURNED={valueReturned}";
        }
        catch (Exception error)
        {
            return $"LSA_MAXIMUM_ALLOWED_PROBE=UNAVAILABLE:{error.GetType().Name}";
        }
        finally
        {
            if (probeValue != IntPtr.Zero)
            {
                try
                {
                    var value = Marshal.PtrToStructure<LsaUnicodeString>(probeValue);
                    if (value.Buffer != IntPtr.Zero && value.Length > 0 &&
                        value.Length <= 4096 && (value.Length & 1) == 0)
                        ZeroMemory(value.Buffer, value.Length);
                }
                catch
                {
                    // Do not let diagnostic cleanup replace the original LSA failure.
                }

                _ = Native.LsaFreeMemory(probeValue);
            }

            if (probeHandle != IntPtr.Zero)
                _ = Native.LsaClose(probeHandle);
        }
    }

    private static string ProbeSecretSetValueOpen(
        IntPtr policy, ref LsaUnicodeString secretName)
    {
        IntPtr probeHandle = IntPtr.Zero;
        var openStatus = unchecked((int)0xFFFFFFFF);
        try
        {
            // This probe only requests a write-capable handle; it never calls
            // LsaSetSecret and closes any unexpectedly returned handle immediately.
            openStatus = Native.LsaOpenSecret(
                policy, ref secretName, SecretSetValue, out probeHandle);
            return $"LSA_SET_VALUE_OPEN_STATUS=0x{unchecked((uint)openStatus):X8}; " +
                $"LSA_SET_VALUE_HANDLE_NONZERO={probeHandle != IntPtr.Zero}";
        }
        catch (Exception error)
        {
            return $"LSA_SET_VALUE_OPEN_PROBE=UNAVAILABLE:{error.GetType().Name}";
        }
        finally
        {
            if (probeHandle != IntPtr.Zero)
                _ = Native.LsaClose(probeHandle);
        }
    }

    private static void VerifyWorkerIdentityAndGroups(
        SafeKernelHandle token, SecurityIdentifier expectedSid, bool emitDiagnostics = false)
    {
        var userSid = ReadFirstSid(token, TokenUser);
        if (!userSid.Equals(expectedSid))
            throw new UnauthorizedAccessException("WORKER_TOKEN_USER_SID_MISMATCH");

        var primaryGroupSid = ReadPrimaryGroupSid(token);
        var groups = ReadSidAndAttributes(token, TokenGroups);
        if (emitDiagnostics)
            WriteWorkerTokenDiagnostics(token, userSid, primaryGroupSid, groups);
        VerifyWorkerGroupPolicy(expectedSid, primaryGroupSid, groups);
    }

    private static void VerifyWorkerGroupPolicy(
        SecurityIdentifier expectedSid,
        SecurityIdentifier primaryGroupSid,
        IReadOnlyList<(SecurityIdentifier Sid, uint Attributes)> groups)
    {
        var accountDomainSid = expectedSid.AccountDomainSid
            ?? throw new UnauthorizedAccessException("WORKER_TOKEN_ACCOUNT_DOMAIN_SID_MISSING");
        var expectedPrimaryGroupSid = new SecurityIdentifier(
            accountDomainSid.Value + "-" + LocalAccountPrimaryGroupRid);
        if (!primaryGroupSid.Equals(expectedPrimaryGroupSid) ||
            AllowedGroups.Contains(primaryGroupSid.Value))
            throw new UnauthorizedAccessException("WORKER_TOKEN_PRIMARY_GROUP_MISMATCH");

        var seenTokenGroups = new HashSet<string>(StringComparer.Ordinal);
        var seenAuthorizationGroups = new HashSet<string>(StringComparer.Ordinal);
        var seenContextGroups = new HashSet<string>(StringComparer.Ordinal);
        var usersEnabled = false;
        var primaryGroupEnabled = false;
        var logonSidCount = 0;
        var integrityGroupCount = 0;

        foreach (var group in groups)
        {
            var sid = group.Sid;
            if (sid.Equals(expectedSid))
                continue;
            if (!seenTokenGroups.Add(sid.Value))
                throw new UnauthorizedAccessException("WORKER_TOKEN_DUPLICATE_GROUP:" + sid.Value);

            if ((group.Attributes & GroupLogonId) == GroupLogonId)
            {
                if (!sid.Value.StartsWith("S-1-5-5-", StringComparison.Ordinal) ||
                    group.Attributes != LogonGroupAttributes)
                    throw new UnauthorizedAccessException("WORKER_TOKEN_LOGON_SID_INVALID");
                logonSidCount++;
                continue;
            }

            if (sid.Value.StartsWith("S-1-16-", StringComparison.Ordinal))
            {
                if (!StringComparer.Ordinal.Equals(sid.Value, MediumIntegritySid) ||
                    group.Attributes != IntegrityGroupAttributes)
                    throw new UnauthorizedAccessException("WORKER_TOKEN_INTEGRITY_GROUP_INVALID");
                integrityGroupCount++;
                continue;
            }

            if (sid.Equals(primaryGroupSid))
            {
                if (group.Attributes != EnabledGroupAttributes)
                    throw new UnauthorizedAccessException("WORKER_TOKEN_PRIMARY_GROUP_ATTRIBUTES_INVALID");
                primaryGroupEnabled = true;
                continue;
            }

            if (ExpectedContextGroups.Contains(sid.Value))
            {
                if (group.Attributes != EnabledGroupAttributes)
                    throw new UnauthorizedAccessException("WORKER_TOKEN_CONTEXT_GROUP_ATTRIBUTES_INVALID:" + sid.Value);
                seenContextGroups.Add(sid.Value);
                continue;
            }

            if (AllowedGroups.Contains(sid.Value))
            {
                if (group.Attributes != EnabledGroupAttributes)
                    throw new UnauthorizedAccessException("WORKER_TOKEN_AUTHORIZATION_GROUP_ATTRIBUTES_INVALID:" + sid.Value);
                seenAuthorizationGroups.Add(sid.Value);
                if (StringComparer.Ordinal.Equals(sid.Value, "S-1-5-32-545"))
                    usersEnabled = true;
                continue;
            }

            throw new UnauthorizedAccessException("WORKER_TOKEN_UNAPPROVED_GROUP:" + sid.Value);
        }

        if (!usersEnabled)
            throw new UnauthorizedAccessException("WORKER_TOKEN_USERS_GROUP_MISSING");
        if (!primaryGroupEnabled)
            throw new UnauthorizedAccessException("WORKER_TOKEN_PRIMARY_GROUP_MISSING");
        if (!seenAuthorizationGroups.SetEquals(AllowedGroups))
            throw new UnauthorizedAccessException("WORKER_TOKEN_REQUIRED_GROUP_SET_MISMATCH");
        if (!seenContextGroups.SetEquals(ExpectedContextGroups))
            throw new UnauthorizedAccessException("WORKER_TOKEN_CONTEXT_GROUP_SET_MISMATCH");
        if (logonSidCount != 1)
            throw new UnauthorizedAccessException("WORKER_TOKEN_LOGON_SID_COUNT_INVALID");
        if (integrityGroupCount != 1)
            throw new UnauthorizedAccessException("WORKER_TOKEN_INTEGRITY_GROUP_COUNT_INVALID");
    }

    private static SecurityIdentifier ReadPrimaryGroupSid(SafeKernelHandle token)
    {
        var buffer = ReadTokenInformation(token, TokenPrimaryGroup);
        try
        {
            var sidPointer = Marshal.ReadIntPtr(buffer);
            if (sidPointer == IntPtr.Zero)
                throw new UnauthorizedAccessException("WORKER_TOKEN_PRIMARY_GROUP_POINTER_EMPTY");
            return new SecurityIdentifier(sidPointer);
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void WriteWorkerTokenDiagnostics(
        SafeKernelHandle token,
        SecurityIdentifier userSid,
        SecurityIdentifier primaryGroupSid,
        IReadOnlyList<(SecurityIdentifier Sid, uint Attributes)> groups)
    {
        var sessionIdBuffer = ReadTokenInformation(token, TokenSessionId);
        int sessionId;
        try
        {
            sessionId = Marshal.ReadInt32(sessionIdBuffer);
        }
        finally
        {
            Marshal.FreeHGlobal(sessionIdBuffer);
        }

        var statisticsBuffer = ReadTokenInformation(token, TokenStatisticsInformation);
        TokenStatisticsData statistics;
        try
        {
            statistics = Marshal.PtrToStructure<TokenStatisticsData>(statisticsBuffer);
        }
        finally
        {
            Marshal.FreeHGlobal(statisticsBuffer);
        }

        var groupSummary = string.Join(";",
            groups.Select((group, index) =>
                $"{index}:{group.Sid.Value}:0x{group.Attributes:X8}"));

        Console.WriteLine($"WORKER_TOKEN_DIAGNOSTIC_USER_SID={userSid.Value}");
        Console.WriteLine($"WORKER_TOKEN_DIAGNOSTIC_PRIMARY_GROUP_SID={primaryGroupSid.Value}");
        Console.WriteLine($"WORKER_TOKEN_SESSION_ID={sessionId}");
        Console.WriteLine($"WORKER_TOKEN_AUTHENTICATION_ID={FormatLuid(statistics.AuthenticationId)}");
        Console.WriteLine($"WORKER_TOKEN_GROUP_COUNT={groups.Count}");
        Console.WriteLine($"WORKER_TOKEN_GROUPS={groupSummary}");
    }

    private static string FormatLuid(Luid value) =>
        $"0x{unchecked((uint)value.HighPart):X8}{value.LowPart:X8}";

    private static void SetMediumIntegrity(SafeKernelHandle token)
    {
        if (!Native.ConvertStringSidToSidW(MediumIntegritySid, out var integritySid))
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "Could not allocate the Medium integrity SID.");

        try
        {
            var label = new TokenMandatoryLabel
            {
                Label = new SidAndAttributes { Sid = integritySid, Attributes = 0x00000020 }
            };
            var labelPointer = Marshal.AllocHGlobal(Marshal.SizeOf<TokenMandatoryLabel>());
            try
            {
                Marshal.StructureToPtr(label, labelPointer, false);
                var length = checked((uint)(Marshal.SizeOf<TokenMandatoryLabel>() +
                    Native.GetLengthSid(integritySid)));
                if (!Native.SetTokenInformation(token, TokenIntegrityLevel, labelPointer, length))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "Could not set the worker token to Medium integrity.");
            }
            finally
            {
                Marshal.FreeHGlobal(labelPointer);
            }
        }
        finally
        {
            Native.LocalFree(integritySid);
        }
    }

    private static void VerifyRestrictedToken(
        SafeKernelHandle token, SecurityIdentifier expectedSid)
    {
        var restrictedFlag = ReadTokenInformation(token, TokenHasRestrictions);
        try
        {
            if (Marshal.ReadInt32(restrictedFlag) == 0)
                throw new UnauthorizedAccessException("WORKER_TOKEN_NOT_RESTRICTED");
        }
        finally
        {
            Marshal.FreeHGlobal(restrictedFlag);
        }

        var restrictingSids = ReadSidAndAttributes(token, TokenRestrictedSids)
            .Select(entry => entry.Sid)
            .ToArray();
        VerifyRestrictedSidPolicy(restrictingSids, expectedSid);

        var integritySid = ReadFirstSid(token, TokenIntegrityLevel);
        VerifyWorkerIntegrity(integritySid);

        VerifyWorkerPrivileges(token);
    }

    private static void VerifyRestrictedSidPolicy(
        IReadOnlyList<SecurityIdentifier> restrictingSids,
        SecurityIdentifier expectedWorkerSid)
    {
        var actual = restrictingSids.Select(sid => sid.Value).ToArray();
        var expected = new HashSet<string>(StringComparer.Ordinal)
        {
            expectedWorkerSid.Value,
            "S-1-5-32-545"
        };
        if (actual.Length != expected.Count ||
            actual.Distinct(StringComparer.Ordinal).Count() != expected.Count ||
            !actual.ToHashSet(StringComparer.Ordinal).SetEquals(expected))
            throw new UnauthorizedAccessException("WORKER_TOKEN_RESTRICTING_SID_MISMATCH");
    }

    private static void VerifyWorkerIntegrity(SecurityIdentifier integritySid)
    {
        if (!StringComparer.Ordinal.Equals(integritySid.Value, MediumIntegritySid))
            throw new UnauthorizedAccessException("WORKER_TOKEN_INTEGRITY_NOT_MEDIUM");
    }

    private static List<LuidAndAttributes> ReadPrivilegesToDelete(SafeKernelHandle token)
    {
        var changeNotifyLuid = LookupPrivilegeLuid("SeChangeNotifyPrivilege");

        var buffer = ReadTokenInformation(token, TokenPrivileges);
        try
        {
            var count = Marshal.ReadInt32(buffer);
            var entrySize = Marshal.SizeOf<LuidAndAttributes>();
            var result = new List<LuidAndAttributes>();
            for (var index = 0; index < count; index++)
            {
                var entry = Marshal.PtrToStructure<LuidAndAttributes>(
                    IntPtr.Add(buffer, sizeof(uint) + index * entrySize));
                if (!entry.Luid.Equals(changeNotifyLuid))
                    result.Add(new LuidAndAttributes { Luid = entry.Luid, Attributes = 0 });
            }

            return result;
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void VerifyWorkerPrivileges(SafeKernelHandle token)
    {
        var impersonateLuid = LookupPrivilegeLuid("SeImpersonatePrivilege");
        var changeNotifyLuid = LookupPrivilegeLuid("SeChangeNotifyPrivilege");

        var buffer = ReadTokenInformation(token, TokenPrivileges);
        try
        {
            var count = Marshal.ReadInt32(buffer);
            var entrySize = Marshal.SizeOf<LuidAndAttributes>();
            var privileges = new LuidAndAttributes[count];
            for (var index = 0; index < count; index++)
                privileges[index] = Marshal.PtrToStructure<LuidAndAttributes>(
                    IntPtr.Add(buffer, sizeof(uint) + index * entrySize));
            VerifyWorkerPrivilegePolicy(privileges, changeNotifyLuid, impersonateLuid);
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static Luid LookupPrivilegeLuid(string privilegeName)
    {
        if (!Native.LookupPrivilegeValueW(null, privilegeName, out var luid))
            throw new Win32Exception(
                Marshal.GetLastWin32Error(),
                $"LookupPrivilegeValueW failed for {privilegeName}.");
        return luid;
    }

    private static void VerifyWorkerPrivilegePolicy(
        IReadOnlyList<LuidAndAttributes> privileges,
        Luid changeNotifyLuid,
        Luid impersonateLuid)
    {
        if (privileges.Any(entry => entry.Luid.Equals(impersonateLuid)))
            throw new UnauthorizedAccessException("WORKER_TOKEN_SEIMPERSONATE_PRESENT");
        if (privileges.Count != 1 || !privileges[0].Luid.Equals(changeNotifyLuid))
            throw new UnauthorizedAccessException("WORKER_TOKEN_UNAPPROVED_PRIVILEGE_PRESENT");
    }

    private static SecurityIdentifier ReadFirstSid(SafeKernelHandle token, int informationClass)
    {
        var buffer = ReadTokenInformation(token, informationClass);
        try
        {
            var entry = Marshal.PtrToStructure<SidAndAttributes>(buffer);
            return new SecurityIdentifier(entry.Sid);
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static (SecurityIdentifier Sid, uint Attributes)[] ReadSidAndAttributes(
        SafeKernelHandle token, int informationClass)
    {
        var buffer = ReadTokenInformation(token, informationClass);
        try
        {
            var count = Marshal.ReadInt32(buffer);
            var entrySize = Marshal.SizeOf<SidAndAttributes>();
            var firstGroupOffset = Marshal.OffsetOf<TokenGroupsHeader>(
                nameof(TokenGroupsHeader.FirstGroup)).ToInt32();
            var result = new (SecurityIdentifier Sid, uint Attributes)[count];
            for (var index = 0; index < count; index++)
            {
                var entry = Marshal.PtrToStructure<SidAndAttributes>(
                    IntPtr.Add(buffer, firstGroupOffset + index * entrySize));
                result[index] = (new SecurityIdentifier(entry.Sid), entry.Attributes);
            }

            return result;
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static IntPtr ReadTokenInformation(SafeKernelHandle token, int informationClass)
    {
        _ = Native.GetTokenInformation(token, informationClass, IntPtr.Zero, 0, out var required);
        var error = Marshal.GetLastWin32Error();
        if (required <= 0 || error != 122)
            throw new Win32Exception(error, "Token information size query failed.");

        var buffer = Marshal.AllocHGlobal(required);
        if (!Native.GetTokenInformation(token, informationClass, buffer, required, out _))
        {
            error = Marshal.GetLastWin32Error();
            Marshal.FreeHGlobal(buffer);
            throw new Win32Exception(error, "Token information query failed.");
        }

        return buffer;
    }

    private static string ProbeSecretDaclAccessCheck()
    {
        SafeKernelHandle? processToken = null;
        SafeKernelHandle? impersonationToken = null;
        IntPtr descriptorBuffer = IntPtr.Zero;
        IntPtr privilegeSetBuffer = IntPtr.Zero;
        try
        {
            var serviceSid = (SecurityIdentifier)new NTAccount(
                @"NT SERVICE\MysticOSSupervisor").Translate(typeof(SecurityIdentifier));
            // AccessCheck requires both owner and primary-group SIDs. SYSTEM is
            // used for those synthetic descriptor fields; the tested DACL ACEs
            // mirror the audited secret DACL and remain unchanged.
            var descriptor = new RawSecurityDescriptor(
                $"O:SYG:SYD:P(A;;0x000F0003;;;SY)(A;;0x000F0003;;;BA)(A;;0x00000002;;;{serviceSid.Value})");
            var descriptorBytes = new byte[descriptor.BinaryLength];
            descriptor.GetBinaryForm(descriptorBytes, 0);
            descriptorBuffer = Marshal.AllocHGlobal(descriptorBytes.Length);
            Marshal.Copy(descriptorBytes, 0, descriptorBuffer, descriptorBytes.Length);

            if (!Native.OpenProcessToken(Native.GetCurrentProcess(), 0x000A, out processToken))
                return $"ACCESSCHECK_PROBE=OPEN_PROCESS_TOKEN_FAILED:{Marshal.GetLastWin32Error()}";
            if (!Native.DuplicateToken(processToken, 2, out impersonationToken))
                return $"ACCESSCHECK_PROBE=DUPLICATE_TOKEN_FAILED:{Marshal.GetLastWin32Error()}";

            privilegeSetBuffer = Marshal.AllocHGlobal(1024);
            var privilegeSetLength = 1024;
            uint grantedAccess = 0;
            var accessStatus = false;
            var mapping = new GenericMapping();
            var apiSuccess = Native.AccessCheck(
                descriptorBuffer, impersonationToken, SecretQueryValue, ref mapping,
                privilegeSetBuffer, ref privilegeSetLength, out grantedAccess, out accessStatus);
            if (!apiSuccess)
                return $"ACCESSCHECK_PROBE=API_FAILED:{Marshal.GetLastWin32Error()}; PRIVILEGE_SET_LENGTH={privilegeSetLength}";

            return $"ACCESSCHECK_PROBE=API_SUCCESS; ACCESS_ALLOWED={accessStatus}; " +
                $"GRANTED_ACCESS=0x{grantedAccess:X8}; REQUESTED_ACCESS=0x{SecretQueryValue:X8}; " +
                $"TOKEN_USER_SID={ReadFirstSid(processToken, TokenUser).Value}; " +
                $"TOKEN_RESTRICTING_SIDS=[{string.Join(",", ReadSidAndAttributes(processToken, TokenRestrictedSids).Select(item => item.Sid.Value))}]";
        }
        catch (Exception error)
        {
            return $"ACCESSCHECK_PROBE=ERROR:{error.GetType().Name}:{error.Message}";
        }
        finally
        {
            if (privilegeSetBuffer != IntPtr.Zero) Marshal.FreeHGlobal(privilegeSetBuffer);
            if (descriptorBuffer != IntPtr.Zero) Marshal.FreeHGlobal(descriptorBuffer);
            impersonationToken?.Dispose();
            processToken?.Dispose();
        }
    }

    private static string DescribeCurrentProcessAndThreadTokens()
    {
        var diagnostics = new List<string>();

        if (Native.OpenProcessToken(Native.GetCurrentProcess(), 0x0008, out var processToken))
        {
            using (processToken)
            {
                try
                {
                    diagnostics.Add(DescribeToken("PROCESS_TOKEN", processToken));
                }
                catch (Exception error)
                {
                    diagnostics.Add($"PROCESS_TOKEN_DETAILS=UNAVAILABLE:{error.GetType().Name}");
                }
            }
        }
        else
        {
            var error = Marshal.GetLastWin32Error();
            diagnostics.Add($"PROCESS_TOKEN_OPEN_ERROR={error}");
        }

        if (Native.OpenThreadToken(
                Native.GetCurrentThread(), 0x0008, true, out var threadToken))
        {
            using (threadToken)
            {
                try
                {
                    diagnostics.Add(DescribeToken("THREAD_TOKEN", threadToken));
                }
                catch (Exception error)
                {
                    diagnostics.Add($"THREAD_TOKEN_DETAILS=UNAVAILABLE:{error.GetType().Name}");
                }
            }
        }
        else
        {
            var error = Marshal.GetLastWin32Error();
            threadToken?.Dispose();
            diagnostics.Add(error == 1008
                ? "THREAD_TOKEN=NONE; THREAD_IMPERSONATION=NOT_ACTIVE"
                : $"THREAD_TOKEN_OPEN_ERROR={error}");
        }

        return "TOKEN_DIAGNOSTICS=" + string.Join("; ", diagnostics);
    }

    private static string DescribeToken(string prefix, SafeKernelHandle token)
    {
        var details = new List<string>();

        void Capture(string field, Func<string> read)
        {
            try
            {
                details.Add($"{prefix}_{field}={read()}");
            }
            catch (Exception error)
            {
                details.Add(
                    $"{prefix}_{field}_ERROR={error.GetType().Name}:{error.Message}");
            }
        }

        Capture("USER_SID", () => ReadFirstSid(token, TokenUser).Value);
        Capture("GROUPS", () => "[" + string.Join(",",
            ReadSidAndAttributes(token, TokenGroups).Select(group =>
                group.Sid.Value + ":0x" + group.Attributes.ToString("X8"))) + "]");
        Capture("RESTRICTING_SIDS", () => "[" + string.Join(",",
            ReadSidAndAttributes(token, TokenRestrictedSids).Select(group =>
                group.Sid.Value + ":0x" + group.Attributes.ToString("X8"))) + "]");
        Capture("TYPE", () =>
        {
            var tokenType = ReadTokenInt32(token, TokenType);
            var tokenTypeName = tokenType switch
            {
                1 => "Primary",
                2 => "Impersonation",
                _ => "Unknown"
            };
            return $"{tokenType}:{tokenTypeName}";
        });
        Capture("IMPERSONATION_LEVEL", () =>
            ReadTokenInt32(token, TokenType) == 2
                ? ReadTokenInt32(token, TokenImpersonationLevel).ToString()
                : "NOT_APPLICABLE");
        Capture("HAS_EVER_BEEN_FILTERED", () =>
            (ReadTokenInt32(token, TokenHasRestrictions) != 0).ToString());

        return string.Join("; ", details);
    }

    private static int ReadTokenInt32(SafeKernelHandle token, int informationClass)
    {
        var buffer = ReadTokenInformation(token, informationClass);
        try
        {
            return Marshal.ReadInt32(buffer);
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }
    }

    private static void ThrowLsaStatus(int status, string operation, string? operationContext = null)
    {
        if (status == 0) return;
        var error = Native.LsaNtStatusToWinError(status);
        var tokenContext = "TOKEN_CONTEXT=UNAVAILABLE";
        try
        {
            using var identity = WindowsIdentity.GetCurrent();
            var serviceSid = (SecurityIdentifier)new NTAccount(
                @"NT SERVICE\MysticOSSupervisor").Translate(typeof(SecurityIdentifier));
            var serviceSidPresent = false;
            var groups = identity.Groups;
            if (groups != null)
            {
                foreach (IdentityReference group in groups)
                {
                    if (StringComparer.Ordinal.Equals(group.Value, serviceSid.Value))
                    {
                        serviceSidPresent = true;
                        break;
                    }
                }
            }
            var userSidIsServiceSid =
                StringComparer.Ordinal.Equals(identity.User?.Value, serviceSid.Value);
            tokenContext =
                $"TOKEN_NAME={identity.Name}; TOKEN_USER_SID={identity.User?.Value ?? "none"}; " +
                $"SUPERVISOR_SERVICE_SID={serviceSid.Value}; " +
                $"TOKEN_USER_IS_SUPERVISOR_SERVICE_SID={userSidIsServiceSid}; " +
                $"SUPERVISOR_SERVICE_SID_GROUP_PRESENT={serviceSidPresent}";
        }
        catch (Exception diagnosticError)
        {
            tokenContext = $"TOKEN_CONTEXT=UNAVAILABLE:{diagnosticError.GetType().Name}";
        }

        throw new Win32Exception(
            unchecked((int)error),
            $"{operation} failed. NTSTATUS=0x{unchecked((uint)status):X8}; " +
            $"WIN32_ERROR={error}; {operationContext ?? "OPERATION_CONTEXT=NONE"}; {tokenContext}; " +
            (operation == "LsaQuerySecret"
                ? DescribeCurrentProcessAndThreadTokens() + "; " + ProbeSecretDaclAccessCheck()
                : "TOKEN_DIAGNOSTICS=NOT_CAPTURED"));
    }

    private static void ZeroMemory(IntPtr address, int length)
    {
        for (var index = 0; index < length; index++)
            Marshal.WriteByte(address, index, 0);
    }

    private static void EnsureWindows()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("Worker token acquisition requires Windows.");
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct GenericMapping
    {
        public uint GenericRead;
        public uint GenericWrite;
        public uint GenericExecute;
        public uint GenericAll;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct LsaObjectAttributes
    {
        public int Length;
        public IntPtr RootDirectory;
        public IntPtr ObjectName;
        public uint Attributes;
        public IntPtr SecurityDescriptor;
        public IntPtr SecurityQualityOfService;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct LsaUnicodeString
    {
        public ushort Length;
        public ushort MaximumLength;
        public IntPtr Buffer;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct TokenGroupsHeader
    {
        public uint GroupCount;
        public SidAndAttributes FirstGroup;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct SidAndAttributes
    {
        public IntPtr Sid;
        public uint Attributes;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct TokenMandatoryLabel
    {
        public SidAndAttributes Label;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct Luid
    {
        public uint LowPart;
        public int HighPart;
        public bool Equals(Luid other) => LowPart == other.LowPart && HighPart == other.HighPart;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct TokenStatisticsData
    {
        public Luid TokenId;
        public Luid AuthenticationId;
        public long ExpirationTime;
        public int TokenType;
        public int ImpersonationLevel;
        public uint DynamicCharged;
        public uint DynamicAvailable;
        public uint GroupCount;
        public uint PrivilegeCount;
        public Luid ModifiedId;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct LuidAndAttributes
    {
        public Luid Luid;
        public uint Attributes;
    }

    private static class Native
    {
        [DllImport("advapi32.dll", SetLastError = true)]
        internal static extern int LsaOpenPolicy(
            IntPtr systemName, ref LsaObjectAttributes objectAttributes,
            uint desiredAccess, out IntPtr policyHandle);

        [DllImport("advapi32.dll", CharSet = CharSet.Unicode)]
        internal static extern int LsaOpenSecret(
            IntPtr policyHandle, ref LsaUnicodeString secretName,
            uint desiredAccess, out IntPtr secretHandle);


        [DllImport("advapi32.dll")]
        internal static extern int LsaQuerySecret(
            IntPtr secretHandle, out IntPtr currentValue,
            IntPtr currentValueSetTime, IntPtr oldValue, IntPtr oldValueSetTime);

        [DllImport("advapi32.dll")]
        internal static extern int LsaFreeMemory(IntPtr buffer);

        [DllImport("advapi32.dll")]
        internal static extern int LsaClose(IntPtr policyHandle);

        [DllImport("advapi32.dll")]
        internal static extern uint LsaNtStatusToWinError(int status);

        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetProcessWindowStation();

        [DllImport("user32.dll", SetLastError = true)]
        internal static extern IntPtr GetThreadDesktop(uint threadId);

        [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetUserObjectInformationW(
            IntPtr userObject, int index, IntPtr information, uint length, out uint needed);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetUserObjectSecurity(
            IntPtr userObject, ref uint securityInformation, IntPtr securityDescriptor,
            uint length, out uint needed);

        [DllImport("kernel32.dll")]
        internal static extern uint GetCurrentThreadId();

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool OpenProcessToken(
            SafeKernelHandle process, uint desiredAccess, out SafeKernelHandle token);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool DuplicateToken(
            SafeKernelHandle existingToken, int impersonationLevel, out SafeKernelHandle duplicateToken);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool ImpersonateLoggedOnUser(SafeKernelHandle token);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool RevertToSelf();

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool AccessCheck(
            IntPtr securityDescriptor, SafeKernelHandle clientToken, uint desiredAccess,
            ref GenericMapping genericMapping, IntPtr privilegeSet, ref int privilegeSetLength,
            out uint grantedAccess, [MarshalAs(UnmanagedType.Bool)] out bool accessStatus);

        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        internal static extern uint GetNamedSecurityInfoW(
            string objectName, int objectType, uint securityInfo,
            out IntPtr owner, out IntPtr group, out IntPtr dacl, out IntPtr sacl,
            out IntPtr securityDescriptor);

        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, ExactSpelling = true, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool ConvertSecurityDescriptorToStringSecurityDescriptorW(
            IntPtr securityDescriptor, uint stringSdRevision, uint securityInformation,
            out IntPtr stringSecurityDescriptor, out uint stringSecurityDescriptorLength);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool OpenProcessToken(
            IntPtr process, uint desiredAccess, out SafeKernelHandle token);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool OpenThreadToken(
            IntPtr thread, uint desiredAccess, [MarshalAs(UnmanagedType.Bool)] bool openAsSelf,
            out SafeKernelHandle token);

        [DllImport("kernel32.dll")]
        internal static extern IntPtr GetCurrentProcess();

        [DllImport("kernel32.dll")]
        internal static extern IntPtr GetCurrentThread();

        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool LogonUserW(
            string userName, string domain, IntPtr password, uint logonType,
            uint logonProvider, out SafeKernelHandle token);

        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool ConvertStringSidToSidW(string stringSid, out IntPtr sid);

        [DllImport("advapi32.dll", SetLastError = true)]
        internal static extern uint GetLengthSid(IntPtr sid);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CreateRestrictedToken(
            SafeKernelHandle existingToken, uint flags, uint disableSidCount,
            IntPtr sidsToDisable, uint deletePrivilegeCount, IntPtr privilegesToDelete,
            uint restrictedSidCount, IntPtr sidsToRestrict, out SafeKernelHandle newToken);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool SetTokenInformation(
            SafeKernelHandle token, int tokenInformationClass, IntPtr tokenInformation,
            uint tokenInformationLength);

        [DllImport("advapi32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetTokenInformation(
            SafeKernelHandle token, int tokenInformationClass, IntPtr tokenInformation,
            int tokenInformationLength, out int returnLength);

        [DllImport(
            "advapi32.dll",
            CharSet = CharSet.Unicode,
            ExactSpelling = true,
            SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool LookupPrivilegeValueW(
            string? systemName, string privilegeName, out Luid luid);

        [DllImport("kernel32.dll")]
        internal static extern IntPtr LocalFree(IntPtr memory);
    }
}
