using System.Runtime.InteropServices;

namespace MysticOS.WindowsSupervisor;

internal sealed class WindowsWorkerEnvironmentBlock : IDisposable
{
    private readonly string[] entries;
    private IntPtr buffer;

    private WindowsWorkerEnvironmentBlock(string[] entries)
    {
        this.entries = entries;
        var serialized = string.Join('\0', entries) + "\0";
        buffer = Marshal.StringToHGlobalUni(serialized);
    }

    internal IntPtr Handle
    {
        get
        {
            ObjectDisposedException.ThrowIf(buffer == IntPtr.Zero, this);
            return buffer;
        }
    }

    internal IReadOnlyList<string> Entries => entries;

    internal static WindowsWorkerEnvironmentBlock Create()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The worker environment block requires Windows.");

        var systemRoot = Environment.GetFolderPath(Environment.SpecialFolder.Windows);
        if (string.IsNullOrWhiteSpace(systemRoot))
            throw new InvalidOperationException("WORKER_ENV_SYSTEM_ROOT_UNAVAILABLE");

        systemRoot = Path.GetFullPath(systemRoot);
        if (!Directory.Exists(systemRoot) ||
            systemRoot.IndexOfAny([';', '=', '\0']) >= 0)
            throw new InvalidOperationException("WORKER_ENV_SYSTEM_ROOT_INVALID");

        var system32 = Path.Combine(systemRoot, "System32");
        if (!Directory.Exists(system32))
            throw new DirectoryNotFoundException("WORKER_ENV_SYSTEM32_UNAVAILABLE");

        // Never copy the Supervisor environment. These four entries are the complete allowlist.
        var values = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            ["NODE_ENV"] = "production",
            ["PATH"] = system32,
            ["SystemRoot"] = systemRoot,
            ["WINDIR"] = systemRoot
        };

        var entries = values
            .OrderBy(pair => pair.Key, StringComparer.OrdinalIgnoreCase)
            .Select(pair => pair.Key + "=" + pair.Value)
            .ToArray();

        if (entries.Length != 4 ||
            entries.Any(entry => entry.IndexOf('\0') >= 0) ||
            entries.Select(entry => entry[..entry.IndexOf('=')])
                .Distinct(StringComparer.OrdinalIgnoreCase).Count() != entries.Length)
            throw new InvalidOperationException("WORKER_ENV_ALLOWLIST_INVALID");

        return new WindowsWorkerEnvironmentBlock(entries);
    }

    internal static int RunSmoke()
    {
        using var block = Create();
        var expectedNames = new[] { "NODE_ENV", "PATH", "SystemRoot", "WINDIR" };
        var actualNames = block.Entries
            .Select(entry => entry[..entry.IndexOf('=')])
            .ToArray();
        if (!actualNames.SequenceEqual(expectedNames, StringComparer.OrdinalIgnoreCase))
            throw new InvalidOperationException("WORKER_ENV_ALLOWLIST_MISMATCH");

        var expectedSerialized = string.Join('\0', block.Entries) + "\0\0";
        var serialized = Marshal.PtrToStringUni(block.Handle, expectedSerialized.Length)
            ?? throw new InvalidOperationException("WORKER_ENV_BLOCK_EMPTY");
        if (!serialized.Contains("NODE_ENV=production", StringComparison.Ordinal) ||
            serialized.Contains("USERPROFILE=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("TEMP=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("TMP=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("SECRET", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("WORKER_ENV_BLOCK_CONTAINS_UNAPPROVED_ENTRY");

        if (!StringComparer.Ordinal.Equals(serialized, expectedSerialized))
            throw new InvalidOperationException("WORKER_ENV_BLOCK_SERIALIZATION_MISMATCH");

        Console.WriteLine("WORKER_ENV_ALLOWLIST=PASS");
        Console.WriteLine("WORKER_ENV_NO_INHERITED_VALUES=PASS");
        Console.WriteLine("WORKER_ENV_UNICODE_DOUBLE_NULL=PASS");
        return 0;
    }

    public void Dispose()
    {
        var current = Interlocked.Exchange(ref buffer, IntPtr.Zero);
        if (current != IntPtr.Zero)
        {
            var length = (entries.Sum(entry => entry.Length) + entries.Length + 1) * sizeof(char);
            for (var offset = 0; offset < length; offset++)
                Marshal.WriteByte(current, offset, 0);
            Marshal.FreeHGlobal(current);
        }
    }
}
