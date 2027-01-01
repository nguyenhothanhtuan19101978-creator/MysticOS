using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsWorkerCredentialStore
{
    private const string WorkerAccount = "MysticLotteryWorker";
    private const string SecretName = "L$MysticOSLotteryCaptureWorkerCredential";
    private const string ServiceName = "MysticOSSupervisor";
    private const string CredentialFileName = "worker-credential.dpapi";
    private const uint SecretQueryValue = 0x0002;
    private const uint CryptProtectLocalMachine = 0x00000004;
    private const uint CryptProtectUiForbidden = 0x00000001;
    private const int MaximumPasswordBytes = 4096;
    private const int MaximumCiphertextBytes = 64 * 1024;

    private static readonly SecurityIdentifier LocalSystem =
        new(WellKnownSidType.LocalSystemSid, null);
    private static readonly SecurityIdentifier Administrators =
        new(WellKnownSidType.BuiltinAdministratorsSid, null);
    private static readonly SecurityIdentifier SupervisorService =
        WindowsTrustAclPolicy.CreateServiceSid(ServiceName);

    private static string StoreDirectory => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),
        "MysticOS", "Supervisor");

    private static string CredentialPath => Path.Combine(StoreDirectory, CredentialFileName);

    internal static int BootstrapDpapiFromInteractivePrompt()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("WORKER_CREDENTIAL_BOOTSTRAP=UNSUPPORTED_PLATFORM");
            return 3;
        }

        byte[]? passwordBytes = null;
        byte[]? ciphertext = null;
        byte[]? verifiedPassword = null;
        string? temporaryPath = null;
        var published = false;
        try
        {
            EnsureAdministrator();
            ValidateCredentialDirectory();
            if (File.Exists(CredentialPath))
                throw new IOException("WORKER_CREDENTIAL_FILE_ALREADY_EXISTS");

            _ = new NTAccount($@"{Environment.MachineName}\\{WorkerAccount}")
                .Translate(typeof(SecurityIdentifier));

            passwordBytes = ReadPasswordBytesFromConsole();
            ValidatePasswordBytes(passwordBytes);
            VerifyWorkerBatchLogon(passwordBytes);
            ciphertext = ProtectForLocalMachine(passwordBytes);
            if (ciphertext.Length <= 0 || ciphertext.Length > MaximumCiphertextBytes)
                throw new InvalidDataException("WORKER_CREDENTIAL_CIPHERTEXT_SIZE_INVALID");

            temporaryPath = CredentialPath + "." + Guid.NewGuid().ToString("N") + ".tmp";
            using (new FileStream(
                temporaryPath, FileMode.CreateNew, FileAccess.Write, FileShare.None,
                4096, FileOptions.WriteThrough))
            {
                // The empty file is protected by the parent directory during creation.
            }

            new FileInfo(temporaryPath).SetAccessControl(CreateCredentialFileSecurity());
            ValidateCredentialFile(temporaryPath);
            using (var stream = new FileStream(
                temporaryPath, FileMode.Open, FileAccess.Write, FileShare.None,
                4096, FileOptions.WriteThrough))
            {
                stream.Write(ciphertext);
                stream.Flush(flushToDisk: true);
            }

            File.Move(temporaryPath, CredentialPath);
            temporaryPath = null;
            published = true;

            ValidateCredentialFile(CredentialPath);
            verifiedPassword = ReadPasswordBytes();
            if (!CryptographicOperations.FixedTimeEquals(passwordBytes, verifiedPassword))
                throw new CryptographicException("WORKER_CREDENTIAL_BOOTSTRAP_ROUNDTRIP_MISMATCH");

            Console.WriteLine("WORKER_CREDENTIAL_ACCOUNT_EXISTS=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_LOGON_BATCH=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_DPAPI_LOCALMACHINE_PROTECT=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_FILE_ACL=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_DPAPI_ROUNDTRIP=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_PLAINTEXT_LOGGED=False");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_CREDENTIAL_BOOTSTRAP=FAIL:{error.GetType().Name}:{error.Message}");
            if (published)
            {
                try
                {
                    File.Delete(CredentialPath);
                    Console.Error.WriteLine("WORKER_CREDENTIAL_PARTIAL_FILE_REMOVED=True");
                }
                catch (Exception cleanupError)
                {
                    Console.Error.WriteLine(
                        $"WORKER_CREDENTIAL_PARTIAL_FILE_CLEANUP=FAIL:{cleanupError.GetType().Name}");
                }
            }
            return 1;
        }
        finally
        {
            if (temporaryPath is not null)
            {
                try { File.Delete(temporaryPath); }
                catch { }
            }
            if (passwordBytes is not null)
                CryptographicOperations.ZeroMemory(passwordBytes);
            if (verifiedPassword is not null)
                CryptographicOperations.ZeroMemory(verifiedPassword);
            if (ciphertext is not null)
                CryptographicOperations.ZeroMemory(ciphertext);
        }
    }

    private static byte[] ReadPasswordBytesFromConsole()
    {
        if (Console.IsInputRedirected || Console.IsOutputRedirected)
            throw new InvalidOperationException("WORKER_CREDENTIAL_BOOTSTRAP_REQUIRES_INTERACTIVE_CONSOLE");

        var characters = new char[MaximumPasswordBytes / sizeof(char)];
        var count = 0;
        try
        {
            Console.Write("Enter the existing MysticLotteryWorker password: ");
            while (true)
            {
                var key = Console.ReadKey(intercept: true);
                if (key.Key == ConsoleKey.Enter)
                {
                    Console.WriteLine();
                    break;
                }
                if (key.Key == ConsoleKey.Escape)
                    throw new OperationCanceledException("WORKER_CREDENTIAL_BOOTSTRAP_CANCELLED");
                if (key.Key == ConsoleKey.Backspace)
                {
                    if (count > 0)
                        characters[--count] = '\\0';
                    continue;
                }
                if (char.IsControl(key.KeyChar) || count >= characters.Length)
                    throw new InvalidDataException("WORKER_CREDENTIAL_INPUT_INVALID");
                characters[count++] = key.KeyChar;
            }

            if (count == 0)
                throw new InvalidDataException("WORKER_CREDENTIAL_PASSWORD_SIZE_INVALID");

            var bytes = new byte[count * sizeof(char)];
            Buffer.BlockCopy(characters, 0, bytes, 0, bytes.Length);
            return bytes;
        }
        finally
        {
            Array.Clear(characters);
        }
    }

    private static void VerifyWorkerBatchLogon(byte[] passwordBytes)
    {
        var passwordPointer = Marshal.AllocHGlobal(passwordBytes.Length + sizeof(char));
        IntPtr token = IntPtr.Zero;
        try
        {
            Marshal.Copy(passwordBytes, 0, passwordPointer, passwordBytes.Length);
            Marshal.WriteInt16(passwordPointer, passwordBytes.Length, 0);
            if (!Native.LogonUserW(
                    WorkerAccount, ".", passwordPointer, 4, 0, out token))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(),
                    "WORKER_CREDENTIAL_LOGON_BATCH_VALIDATION_FAILED");
        }
        finally
        {
            ZeroNative(passwordPointer, passwordBytes.Length + sizeof(char));
            Marshal.FreeHGlobal(passwordPointer);
            if (token != IntPtr.Zero)
                _ = Native.CloseHandle(token);
        }
    }

    internal static int MigrateExistingLsaSecretToDpapi()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("WORKER_CREDENTIAL_MIGRATION=UNSUPPORTED_PLATFORM");
            return 3;
        }

        byte[]? passwordBytes = null;
        byte[]? ciphertext = null;
        byte[]? verifiedPassword = null;
        string? temporaryPath = null;
        var published = false;
        try
        {
            EnsureAdministrator();
            ValidateCredentialDirectory();
            if (File.Exists(CredentialPath))
                throw new IOException("WORKER_CREDENTIAL_FILE_ALREADY_EXISTS");

            passwordBytes = ReadExistingLsaSecret();
            ValidatePasswordBytes(passwordBytes);
            ciphertext = ProtectForLocalMachine(passwordBytes);
            if (ciphertext.Length <= 0 || ciphertext.Length > MaximumCiphertextBytes)
                throw new InvalidDataException("WORKER_CREDENTIAL_CIPHERTEXT_SIZE_INVALID");

            temporaryPath = CredentialPath + "." + Guid.NewGuid().ToString("N") + ".tmp";
            using (new FileStream(
                temporaryPath, FileMode.CreateNew, FileAccess.Write, FileShare.None,
                4096, FileOptions.WriteThrough))
            {
                // The empty file is protected by the parent directory during creation.
            }

            new FileInfo(temporaryPath).SetAccessControl(CreateCredentialFileSecurity());
            ValidateCredentialFile(temporaryPath);
            using (var stream = new FileStream(
                temporaryPath, FileMode.Open, FileAccess.Write, FileShare.None,
                4096, FileOptions.WriteThrough))
            {
                stream.Write(ciphertext);
                stream.Flush(flushToDisk: true);
            }

            File.Move(temporaryPath, CredentialPath);
            temporaryPath = null;
            published = true;

            ValidateCredentialFile(CredentialPath);
            verifiedPassword = ReadPasswordBytes();
            if (!CryptographicOperations.FixedTimeEquals(passwordBytes, verifiedPassword))
                throw new CryptographicException("WORKER_CREDENTIAL_MIGRATION_ROUNDTRIP_MISMATCH");

            Console.WriteLine("WORKER_CREDENTIAL_LSA_READ=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_DPAPI_LOCALMACHINE_PROTECT=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_FILE_ACL=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_DPAPI_ROUNDTRIP=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_LSA_SECRET_PRESERVED=True");
            Console.WriteLine("WORKER_CREDENTIAL_PLAINTEXT_LOGGED=False");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_CREDENTIAL_MIGRATION=FAIL:{error.GetType().Name}:{error.Message}");
            if (published)
            {
                try
                {
                    File.Delete(CredentialPath);
                    Console.Error.WriteLine("WORKER_CREDENTIAL_PARTIAL_FILE_REMOVED=True");
                }
                catch (Exception cleanupError)
                {
                    Console.Error.WriteLine(
                        $"WORKER_CREDENTIAL_PARTIAL_FILE_CLEANUP=FAIL:{cleanupError.GetType().Name}");
                }
            }
            return 1;
        }
        finally
        {
            if (temporaryPath is not null)
            {
                try { File.Delete(temporaryPath); }
                catch { }
            }
            if (passwordBytes is not null)
                CryptographicOperations.ZeroMemory(passwordBytes);
            if (verifiedPassword is not null)
                CryptographicOperations.ZeroMemory(verifiedPassword);
            if (ciphertext is not null)
                CryptographicOperations.ZeroMemory(ciphertext);
        }
    }

    internal static int RunReadProbeAsSupervisor()
    {
        byte[]? passwordBytes = null;
        try
        {
            passwordBytes = ReadPasswordBytes();
            Console.WriteLine("WORKER_CREDENTIAL_FILE_ACL=PASS");
            Console.WriteLine("DPAPI_LOCALMACHINE_UNPROTECT=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_PAYLOAD_VALID=PASS");
            Console.WriteLine("WORKER_CREDENTIAL_VALUE_LOGGED=False");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"WORKER_CREDENTIAL_READ_PROBE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
        finally
        {
            if (passwordBytes is not null)
                CryptographicOperations.ZeroMemory(passwordBytes);
        }
    }

    internal static byte[] ReadPasswordBytes()
    {
        ValidateCredentialDirectory();
        ValidateCredentialFile(CredentialPath);

        var fileInfo = new FileInfo(CredentialPath);
        if (fileInfo.Length <= 0 || fileInfo.Length > MaximumCiphertextBytes)
            throw new InvalidDataException("WORKER_CREDENTIAL_CIPHERTEXT_SIZE_INVALID");

        byte[] ciphertext;
        using (var stream = new FileStream(
            CredentialPath, FileMode.Open, FileAccess.Read, FileShare.Read))
        {
            if (stream.Length <= 0 || stream.Length > MaximumCiphertextBytes)
                throw new InvalidDataException("WORKER_CREDENTIAL_CIPHERTEXT_SIZE_INVALID");
            ciphertext = new byte[checked((int)stream.Length)];
            stream.ReadExactly(ciphertext);
        }

        try
        {
            var plaintext = UnprotectForLocalMachine(ciphertext);
            try
            {
                ValidatePasswordBytes(plaintext);
                return plaintext;
            }
            catch
            {
                CryptographicOperations.ZeroMemory(plaintext);
                throw;
            }
        }
        finally
        {
            CryptographicOperations.ZeroMemory(ciphertext);
        }
    }

    private static byte[] ReadExistingLsaSecret()
    {
        IntPtr policy = IntPtr.Zero;
        IntPtr secretHandle = IntPtr.Zero;
        IntPtr secretValue = IntPtr.Zero;
        IntPtr namePointer = IntPtr.Zero;
        IntPtr valueBuffer = IntPtr.Zero;
        var valueLength = 0;
        try
        {
            var attributes = new LsaObjectAttributes
            {
                Length = Marshal.SizeOf<LsaObjectAttributes>()
            };
            var status = Native.LsaOpenPolicy(
                IntPtr.Zero, ref attributes, 0, out policy);
            ThrowLsaStatus(status, "LsaOpenPolicy");

            namePointer = Marshal.StringToHGlobalUni(SecretName);
            var name = new LsaUnicodeString
            {
                Buffer = namePointer,
                Length = checked((ushort)(SecretName.Length * sizeof(char))),
                MaximumLength = checked((ushort)((SecretName.Length + 1) * sizeof(char)))
            };

            status = Native.LsaOpenSecret(policy, ref name, SecretQueryValue, out secretHandle);
            ThrowLsaStatus(status, "LsaOpenSecret");

            status = Native.LsaQuerySecret(
                secretHandle, out secretValue, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero);
            ThrowLsaStatus(status, "LsaQuerySecret");

            if (secretValue == IntPtr.Zero)
                throw new InvalidDataException("WORKER_LSA_SECRET_VALUE_EMPTY");

            var value = Marshal.PtrToStructure<LsaUnicodeString>(secretValue);
            valueBuffer = value.Buffer;
            valueLength = value.Length;
            if (valueBuffer == IntPtr.Zero ||
                valueLength < sizeof(char) ||
                valueLength > MaximumPasswordBytes ||
                (valueLength & 1) != 0)
                throw new InvalidDataException("WORKER_LSA_SECRET_VALUE_INVALID");

            var result = new byte[valueLength];
            Marshal.Copy(valueBuffer, result, 0, result.Length);
            try
            {
                ValidatePasswordBytes(result);
                return result;
            }
            catch
            {
                CryptographicOperations.ZeroMemory(result);
                throw;
            }
        }
        finally
        {
            if (valueBuffer != IntPtr.Zero && valueLength > 0 &&
                valueLength <= MaximumPasswordBytes && (valueLength & 1) == 0)
                ZeroNative(valueBuffer, valueLength);
            if (secretValue != IntPtr.Zero)
                _ = Native.LsaFreeMemory(secretValue);
            if (namePointer != IntPtr.Zero)
                Marshal.FreeHGlobal(namePointer);
            if (secretHandle != IntPtr.Zero)
                _ = Native.LsaClose(secretHandle);
            if (policy != IntPtr.Zero)
                _ = Native.LsaClose(policy);
        }
    }

    private static byte[] ProtectForLocalMachine(byte[] plaintext)
    {
        var inputPointer = Marshal.AllocHGlobal(plaintext.Length);
        var output = default(DataBlob);
        try
        {
            Marshal.Copy(plaintext, 0, inputPointer, plaintext.Length);
            var input = new DataBlob { Size = plaintext.Length, Data = inputPointer };
            if (!Native.CryptProtectData(
                ref input, "MysticOS Worker Credential v1",
                IntPtr.Zero, IntPtr.Zero, IntPtr.Zero,
                CryptProtectLocalMachine | CryptProtectUiForbidden,
                out output))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(), "CryptProtectData failed.");

            if (output.Data == IntPtr.Zero ||
                output.Size <= 0 ||
                output.Size > MaximumCiphertextBytes)
                throw new InvalidDataException("WORKER_CREDENTIAL_CIPHERTEXT_SIZE_INVALID");

            var result = new byte[output.Size];
            Marshal.Copy(output.Data, result, 0, result.Length);
            return result;
        }
        finally
        {
            ZeroNative(inputPointer, plaintext.Length);
            Marshal.FreeHGlobal(inputPointer);
            if (output.Data != IntPtr.Zero)
                _ = Native.LocalFree(output.Data);
        }
    }

    private static byte[] UnprotectForLocalMachine(byte[] ciphertext)
    {
        var inputPointer = Marshal.AllocHGlobal(ciphertext.Length);
        var output = default(DataBlob);
        try
        {
            Marshal.Copy(ciphertext, 0, inputPointer, ciphertext.Length);
            var input = new DataBlob { Size = ciphertext.Length, Data = inputPointer };
            if (!Native.CryptUnprotectData(
                ref input, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero,
                CryptProtectUiForbidden, out output))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(), "CryptUnprotectData failed.");

            if (output.Data == IntPtr.Zero ||
                output.Size < sizeof(char) ||
                output.Size > MaximumPasswordBytes ||
                (output.Size & 1) != 0)
                throw new InvalidDataException("WORKER_CREDENTIAL_PLAINTEXT_SIZE_INVALID");

            var result = new byte[output.Size];
            Marshal.Copy(output.Data, result, 0, result.Length);
            return result;
        }
        finally
        {
            ZeroNative(inputPointer, ciphertext.Length);
            Marshal.FreeHGlobal(inputPointer);
            if (output.Data != IntPtr.Zero)
            {
                if (output.Size > 0 && output.Size <= MaximumPasswordBytes)
                    ZeroNative(output.Data, output.Size);
                _ = Native.LocalFree(output.Data);
            }
        }
    }

    private static void ValidatePasswordBytes(byte[] passwordBytes)
    {
        if (passwordBytes.Length < sizeof(char) ||
            passwordBytes.Length > MaximumPasswordBytes ||
            (passwordBytes.Length & 1) != 0)
            throw new InvalidDataException("WORKER_CREDENTIAL_PASSWORD_SIZE_INVALID");

        for (var index = 0; index < passwordBytes.Length; index += sizeof(char))
        {
            if (passwordBytes[index] == 0 && passwordBytes[index + 1] == 0)
                throw new InvalidDataException("WORKER_CREDENTIAL_PASSWORD_CONTAINS_NUL");
        }

        _ = new UnicodeEncoding(false, false, true).GetCharCount(passwordBytes);
    }

    private static void EnsureAdministrator()
    {
        using var identity = WindowsIdentity.GetCurrent();
        if (!new WindowsPrincipal(identity).IsInRole(WindowsBuiltInRole.Administrator))
            throw new UnauthorizedAccessException("WORKER_CREDENTIAL_MIGRATION_REQUIRES_ELEVATED_ADMIN");
    }

    private static void ValidateCredentialDirectory()
    {
        if (!Directory.Exists(StoreDirectory))
            throw new DirectoryNotFoundException("SUPERVISOR_CREDENTIAL_DIRECTORY_MISSING");

        var attributes = File.GetAttributes(StoreDirectory);
        if ((attributes & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("SUPERVISOR_CREDENTIAL_DIRECTORY_MUST_NOT_BE_REPARSE_POINT");

        var security = new DirectoryInfo(StoreDirectory).GetAccessControl(
            AccessControlSections.Owner | AccessControlSections.Access);
        ValidateAcl(security, isDirectory: true);
    }

    private static void ValidateCredentialFile(string path)
    {
        var attributes = File.GetAttributes(path);
        if ((attributes & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("WORKER_CREDENTIAL_FILE_MUST_NOT_BE_REPARSE_POINT");

        var security = new FileInfo(path).GetAccessControl(
            AccessControlSections.Owner | AccessControlSections.Access);
        ValidateAcl(security, isDirectory: false);
    }

    private static void ValidateAcl(FileSystemSecurity security, bool isDirectory)
    {
        if (!security.AreAccessRulesProtected)
            throw new UnauthorizedAccessException("WORKER_CREDENTIAL_DACL_MUST_BE_PROTECTED");

        var owner = security.GetOwner(typeof(SecurityIdentifier)) as SecurityIdentifier;
        if (owner is null || (!owner.Equals(LocalSystem) && !owner.Equals(Administrators)))
            throw new UnauthorizedAccessException("WORKER_CREDENTIAL_OWNER_INVALID");

        var rules = security.GetAccessRules(true, true, typeof(SecurityIdentifier));
        if (rules.Count != 3)
            throw new UnauthorizedAccessException("WORKER_CREDENTIAL_DACL_ACE_COUNT_INVALID");

        var seenSystem = false;
        var seenAdministrators = false;
        var seenSupervisor = false;
        foreach (AuthorizationRule rule in rules)
        {
            if (rule is not FileSystemAccessRule access ||
                access.AccessControlType != AccessControlType.Allow ||
                access.IsInherited ||
                access.PropagationFlags != PropagationFlags.None)
                throw new UnauthorizedAccessException("WORKER_CREDENTIAL_DACL_RULE_INVALID");

            var sid = access.IdentityReference as SecurityIdentifier
                ?? throw new UnauthorizedAccessException("WORKER_CREDENTIAL_DACL_SID_INVALID");
            var expectedRights = sid.Equals(SupervisorService) && !isDirectory
                ? FileSystemRights.Read | FileSystemRights.Synchronize
                : FileSystemRights.FullControl;
            var expectedInheritance = isDirectory
                ? InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit
                : InheritanceFlags.None;

            if (access.FileSystemRights != expectedRights ||
                access.InheritanceFlags != expectedInheritance)
                throw new UnauthorizedAccessException("WORKER_CREDENTIAL_DACL_RIGHTS_INVALID");

            if (sid.Equals(LocalSystem) && !seenSystem)
                seenSystem = true;
            else if (sid.Equals(Administrators) && !seenAdministrators)
                seenAdministrators = true;
            else if (sid.Equals(SupervisorService) && !seenSupervisor)
                seenSupervisor = true;
            else
                throw new UnauthorizedAccessException("WORKER_CREDENTIAL_DACL_PRINCIPAL_INVALID");
        }

        if (!seenSystem || !seenAdministrators || !seenSupervisor)
            throw new UnauthorizedAccessException("WORKER_CREDENTIAL_DACL_PRINCIPAL_MISSING");
    }

    private static FileSecurity CreateCredentialFileSecurity()
    {
        var security = new FileSecurity();
        security.SetAccessRuleProtection(true, false);
        security.SetOwner(Administrators);
        security.AddAccessRule(new FileSystemAccessRule(
            LocalSystem, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            Administrators, FileSystemRights.FullControl, AccessControlType.Allow));
        security.AddAccessRule(new FileSystemAccessRule(
            SupervisorService, FileSystemRights.Read, AccessControlType.Allow));
        return security;
    }

    private static void ThrowLsaStatus(int status, string operation)
    {
        if (status == 0)
            return;
        var error = Native.LsaNtStatusToWinError(status);
        throw new Win32Exception(
            unchecked((int)error),
            $"{operation} failed. NTSTATUS=0x{unchecked((uint)status):X8}; WIN32_ERROR={error}");
    }

    private static void ZeroNative(IntPtr address, int length)
    {
        for (var index = 0; index < length; index++)
            Marshal.WriteByte(address, index, 0);
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct DataBlob
    {
        public int Size;
        public IntPtr Data;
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

    private static class Native
    {
        [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool LogonUserW(
            string username, string domain, IntPtr password,
            int logonType, int logonProvider, out IntPtr token);

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CloseHandle(IntPtr handle);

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
        internal static extern int LsaClose(IntPtr handle);

        [DllImport("advapi32.dll")]
        internal static extern uint LsaNtStatusToWinError(int status);

        [DllImport("crypt32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CryptProtectData(
            ref DataBlob dataIn, string description, IntPtr optionalEntropy,
            IntPtr reserved, IntPtr prompt, uint flags, out DataBlob dataOut);

        [DllImport("crypt32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CryptUnprotectData(
            ref DataBlob dataIn, IntPtr description, IntPtr optionalEntropy,
            IntPtr reserved, IntPtr prompt, uint flags, out DataBlob dataOut);

        [DllImport("kernel32.dll", SetLastError = true)]
        internal static extern IntPtr LocalFree(IntPtr memory);
    }
}
