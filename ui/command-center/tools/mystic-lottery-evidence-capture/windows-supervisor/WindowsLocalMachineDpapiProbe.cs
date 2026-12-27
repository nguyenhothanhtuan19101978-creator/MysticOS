using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;

namespace MysticOS.WindowsSupervisor;

internal static class WindowsLocalMachineDpapiProbe
{
    private const uint CryptProtectLocalMachine = 0x00000004;
    private const uint CryptProtectUiForbidden = 0x00000001;
    private const int MaximumBlobBytes = 64 * 1024;
    private const string ProbeFileName = "dpapi-localmachine-probe.bin";
    private const string ProbePayload = "MysticOS/DPAPI/LocalMachine/Probe/v1";

    private static string ProbeDirectory => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),
        "MysticOS", "Supervisor");

    private static string ProbePath => Path.Combine(ProbeDirectory, ProbeFileName);

    internal static int Provision()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("DPAPI_LOCALMACHINE_PROBE=UNSUPPORTED_PLATFORM");
            return 3;
        }

        byte[]? plaintext = null;
        IntPtr plaintextBuffer = IntPtr.Zero;
        var encrypted = default(DataBlob);
        string? temporaryPath = null;
        try
        {
            EnsureExistingPrivateDirectory();
            if (File.Exists(ProbePath))
                throw new IOException("DPAPI_PROBE_ARTIFACT_ALREADY_EXISTS");

            plaintext = Encoding.UTF8.GetBytes(ProbePayload);
            plaintextBuffer = Marshal.AllocHGlobal(plaintext.Length);
            Marshal.Copy(plaintext, 0, plaintextBuffer, plaintext.Length);
            var input = new DataBlob { Size = plaintext.Length, Data = plaintextBuffer };

            if (!Native.CryptProtectData(
                ref input,
                "MysticOS DPAPI LocalMachine diagnostic",
                IntPtr.Zero,
                IntPtr.Zero,
                IntPtr.Zero,
                CryptProtectLocalMachine | CryptProtectUiForbidden,
                out encrypted))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(), "CryptProtectData failed.");

            if (encrypted.Data == IntPtr.Zero ||
                encrypted.Size <= 0 ||
                encrypted.Size > MaximumBlobBytes)
                throw new InvalidOperationException("DPAPI_PROBE_CIPHERTEXT_SIZE_INVALID");

            var ciphertext = new byte[encrypted.Size];
            try
            {
                Marshal.Copy(encrypted.Data, ciphertext, 0, ciphertext.Length);
                temporaryPath = ProbePath + "." + Guid.NewGuid().ToString("N") + ".tmp";
                using (var stream = new FileStream(
                    temporaryPath, FileMode.CreateNew, FileAccess.Write,
                    FileShare.None, 4096, FileOptions.WriteThrough))
                {
                    stream.Write(ciphertext);
                    stream.Flush(flushToDisk: true);
                }

                File.Move(temporaryPath, ProbePath);
                temporaryPath = null;
            }
            finally
            {
                CryptographicOperations.ZeroMemory(ciphertext);
            }

            Console.WriteLine("DPAPI_LOCALMACHINE_PROBE_PROVISION=PASS");
            Console.WriteLine("DPAPI_PROBE_CIPHERTEXT_FILE=CREATED");
            Console.WriteLine("DPAPI_PROBE_PLAINTEXT_PERSISTED=False");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"DPAPI_LOCALMACHINE_PROBE_PROVISION=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
        finally
        {
            if (plaintextBuffer != IntPtr.Zero && plaintext is not null)
                ZeroNative(plaintextBuffer, plaintext.Length);
            if (plaintext is not null)
                CryptographicOperations.ZeroMemory(plaintext);
            if (encrypted.Data != IntPtr.Zero)
                _ = Native.LocalFree(encrypted.Data);
            if (temporaryPath is not null)
            {
                try { File.Delete(temporaryPath); }
                catch { }
            }
        }
    }

    internal static int RunAsSupervisor()
    {
        if (!OperatingSystem.IsWindows())
        {
            Console.Error.WriteLine("DPAPI_LOCALMACHINE_PROBE=UNSUPPORTED_PLATFORM");
            return 3;
        }

        byte[]? ciphertext = null;
        byte[]? plaintext = null;
        IntPtr ciphertextBuffer = IntPtr.Zero;
        var decrypted = default(DataBlob);
        try
        {
            EnsureExistingPrivateDirectory();
            var attributes = File.GetAttributes(ProbePath);
            if ((attributes & FileAttributes.ReparsePoint) != 0)
                throw new UnauthorizedAccessException("DPAPI_PROBE_FILE_MUST_NOT_BE_REPARSE_POINT");

            var fileInfo = new FileInfo(ProbePath);
            if (fileInfo.Length <= 0 || fileInfo.Length > MaximumBlobBytes)
                throw new InvalidDataException("DPAPI_PROBE_CIPHERTEXT_SIZE_INVALID");

            ciphertext = File.ReadAllBytes(ProbePath);
            ciphertextBuffer = Marshal.AllocHGlobal(ciphertext.Length);
            Marshal.Copy(ciphertext, 0, ciphertextBuffer, ciphertext.Length);
            var input = new DataBlob { Size = ciphertext.Length, Data = ciphertextBuffer };

            if (!Native.CryptUnprotectData(
                ref input,
                IntPtr.Zero,
                IntPtr.Zero,
                IntPtr.Zero,
                IntPtr.Zero,
                CryptProtectUiForbidden,
                out decrypted))
                throw new Win32Exception(
                    Marshal.GetLastWin32Error(), "CryptUnprotectData failed.");

            if (decrypted.Data == IntPtr.Zero ||
                decrypted.Size != Encoding.UTF8.GetByteCount(ProbePayload))
                throw new InvalidDataException("DPAPI_PROBE_PLAINTEXT_SIZE_MISMATCH");

            plaintext = new byte[decrypted.Size];
            Marshal.Copy(decrypted.Data, plaintext, 0, plaintext.Length);
            var expected = Encoding.UTF8.GetBytes(ProbePayload);
            try
            {
                if (!CryptographicOperations.FixedTimeEquals(plaintext, expected))
                    throw new InvalidDataException("DPAPI_PROBE_PAYLOAD_MISMATCH");
            }
            finally
            {
                CryptographicOperations.ZeroMemory(expected);
            }

            Console.WriteLine("DPAPI_PROBE_FILE_READ=PASS");
            Console.WriteLine("DPAPI_LOCALMACHINE_UNPROTECT=PASS");
            Console.WriteLine("DPAPI_PROBE_PAYLOAD_MATCH=PASS");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"DPAPI_LOCALMACHINE_PROBE=FAIL:{error.GetType().Name}:{error.Message}");
            return 1;
        }
        finally
        {
            if (decrypted.Data != IntPtr.Zero)
            {
                if (decrypted.Size > 0 && decrypted.Size <= MaximumBlobBytes)
                    ZeroNative(decrypted.Data, decrypted.Size);
                _ = Native.LocalFree(decrypted.Data);
            }
            if (ciphertextBuffer != IntPtr.Zero && ciphertext is not null)
                ZeroNative(ciphertextBuffer, ciphertext.Length);
            if (ciphertext is not null)
                CryptographicOperations.ZeroMemory(ciphertext);
            if (plaintext is not null)
                CryptographicOperations.ZeroMemory(plaintext);
        }
    }

    private static void EnsureExistingPrivateDirectory()
    {
        if (!Directory.Exists(ProbeDirectory))
            throw new DirectoryNotFoundException("SUPERVISOR_DIAGNOSTIC_DIRECTORY_MISSING");

        var attributes = File.GetAttributes(ProbeDirectory);
        if ((attributes & FileAttributes.ReparsePoint) != 0)
            throw new UnauthorizedAccessException("SUPERVISOR_DIAGNOSTIC_DIRECTORY_MUST_NOT_BE_REPARSE_POINT");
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

    private static class Native
    {
        [DllImport("crypt32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CryptProtectData(
            ref DataBlob dataIn,
            string description,
            IntPtr optionalEntropy,
            IntPtr reserved,
            IntPtr prompt,
            uint flags,
            out DataBlob dataOut);

        [DllImport("crypt32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool CryptUnprotectData(
            ref DataBlob dataIn,
            IntPtr description,
            IntPtr optionalEntropy,
            IntPtr reserved,
            IntPtr prompt,
            uint flags,
            out DataBlob dataOut);

        [DllImport("kernel32.dll", SetLastError = true)]
        internal static extern IntPtr LocalFree(IntPtr memory);
    }
}
