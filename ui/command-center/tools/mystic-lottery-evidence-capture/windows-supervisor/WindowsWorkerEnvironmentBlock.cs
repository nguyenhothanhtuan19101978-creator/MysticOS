using System.Runtime.InteropServices;
using System.Text.RegularExpressions;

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

    internal static WindowsWorkerEnvironmentBlock Create() => CreateCore(null);

    internal static WindowsWorkerEnvironmentBlock CreateUser32Stage2Diagnostic() =>
        CreateCore(null, enableCoreHostTrace: true);

    internal static WindowsWorkerEnvironmentBlock Create(string publicationPipePath) =>
        Create(publicationPipePath, null);

    internal static WindowsWorkerEnvironmentBlock Create(
        string publicationPipePath, string? workerCommandPipePath)
    {
        if (!Regex.IsMatch(publicationPipePath ?? string.Empty,
                @"^\\\\\.\\pipe\\MysticOS\.LotteryEvidenceCapture\.Publication\.v1\.[A-Za-z0-9-]{16,64}$",
                RegexOptions.CultureInvariant))
            throw new ArgumentException("WORKER_ENV_PUBLICATION_PIPE_INVALID", nameof(publicationPipePath));
        if (workerCommandPipePath is not null &&
            !Regex.IsMatch(workerCommandPipePath,
                @"^\\\\\.\\pipe\\MysticOS\.LotteryEvidenceCapture\.WorkerCommand\.v1\.[A-Za-z0-9-]{16,64}$",
                RegexOptions.CultureInvariant))
            throw new ArgumentException("WORKER_ENV_COMMAND_PIPE_INVALID", nameof(workerCommandPipePath));
        return CreateCore(publicationPipePath, workerCommandPipePath);
    }

    private static WindowsWorkerEnvironmentBlock CreateCore(
        string? publicationPipePath, string? workerCommandPipePath = null,
        bool enableCoreHostTrace = false)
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

        // Never copy the Supervisor environment. The base four entries plus the approved publication endpoint are the complete allowlist.
        var values = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            ["MYSTICOS_OBJECT_PUBLICATION_PIPE"] = publicationPipePath ?? string.Empty,
            ["NODE_ENV"] = "production",
            ["PATH"] = system32,
            ["SystemRoot"] = systemRoot,
            ["WINDIR"] = systemRoot
        };

        if (publicationPipePath is null)
            values.Remove("MYSTICOS_OBJECT_PUBLICATION_PIPE");
        if (workerCommandPipePath is not null)
            values["MYSTICOS_WORKER_COMMAND_PIPE"] = workerCommandPipePath;
        if (enableCoreHostTrace)
        {
            values["COREHOST_TRACE"] = "1";
            values["COREHOST_TRACE_VERBOSITY"] = "4";
        }

        var entries = values
            .OrderBy(pair => pair.Key, StringComparer.OrdinalIgnoreCase)
            .Select(pair => pair.Key + "=" + pair.Value)
            .ToArray();

        if (entries.Length != 4 + (publicationPipePath is null ? 0 : 1) +
                (workerCommandPipePath is null ? 0 : 1) + (enableCoreHostTrace ? 2 : 0) ||
            entries.Any(entry => entry.IndexOf('\0') >= 0) ||
            entries.Select(entry => entry[..entry.IndexOf('=')])
                .Distinct(StringComparer.OrdinalIgnoreCase).Count() != entries.Length)
            throw new InvalidOperationException("WORKER_ENV_ALLOWLIST_INVALID");

        return new WindowsWorkerEnvironmentBlock(entries);
    }

    internal static int RunSmoke()
    {
        const string publicationPipePath = @"\\.\pipe\MysticOS.LotteryEvidenceCapture.Publication.v1.0123456789abcdef";
        const string commandPipePath = @"\\.\pipe\MysticOS.LotteryEvidenceCapture.WorkerCommand.v1.0123456789abcdef";
        using var block = Create(publicationPipePath, commandPipePath);
        var expectedNames = new[]
        {
            "MYSTICOS_OBJECT_PUBLICATION_PIPE", "MYSTICOS_WORKER_COMMAND_PIPE",
            "NODE_ENV", "PATH", "SystemRoot", "WINDIR"
        };
        var actualNames = block.Entries
            .Select(entry => entry[..entry.IndexOf('=')])
            .ToArray();
        if (!actualNames.SequenceEqual(expectedNames, StringComparer.OrdinalIgnoreCase))
            throw new InvalidOperationException("WORKER_ENV_ALLOWLIST_MISMATCH");

        var expectedSerialized = string.Join('\0', block.Entries) + "\0\0";
        var serialized = Marshal.PtrToStringUni(block.Handle, expectedSerialized.Length)
            ?? throw new InvalidOperationException("WORKER_ENV_BLOCK_EMPTY");
        if (!serialized.Contains("NODE_ENV=production", StringComparison.Ordinal) ||
            !serialized.Contains("MYSTICOS_OBJECT_PUBLICATION_PIPE=" + publicationPipePath, StringComparison.Ordinal) ||
            !serialized.Contains("MYSTICOS_WORKER_COMMAND_PIPE=" + commandPipePath, StringComparison.Ordinal) ||
            serialized.Contains("USERPROFILE=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("TEMP=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("TMP=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("SECRET", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("WORKER_ENV_BLOCK_CONTAINS_UNAPPROVED_ENTRY");

        if (!StringComparer.Ordinal.Equals(serialized, expectedSerialized))
            throw new InvalidOperationException("WORKER_ENV_BLOCK_SERIALIZATION_MISMATCH");

        Console.WriteLine("WORKER_ENV_ALLOWLIST=PASS");
        Console.WriteLine("WORKER_ENV_PUBLICATION_PIPE=PASS");
        Console.WriteLine("WORKER_ENV_COMMAND_PIPE=PASS");
        Console.WriteLine("WORKER_ENV_NO_INHERITED_VALUES=PASS");
        Console.WriteLine("WORKER_ENV_UNICODE_DOUBLE_NULL=PASS");
        return 0;
    }

    internal static int RunUser32Stage2DiagnosticSmoke()
    {
        using var block = CreateUser32Stage2Diagnostic();
        var expectedNames = new[]
        {
            "COREHOST_TRACE", "COREHOST_TRACE_VERBOSITY",
            "NODE_ENV", "PATH", "SystemRoot", "WINDIR"
        };
        var actualNames = block.Entries
            .Select(entry => entry[..entry.IndexOf('=')])
            .ToArray();
        if (!actualNames.SequenceEqual(expectedNames, StringComparer.OrdinalIgnoreCase))
            throw new InvalidOperationException("USER32_STAGE2_ENV_ALLOWLIST_MISMATCH");

        var expectedSerialized = string.Join('\0', block.Entries) + "\0\0";
        var serialized = Marshal.PtrToStringUni(block.Handle, expectedSerialized.Length)
            ?? throw new InvalidOperationException("USER32_STAGE2_ENV_BLOCK_EMPTY");
        if (!serialized.Contains("COREHOST_TRACE=1", StringComparison.Ordinal) ||
            !serialized.Contains("COREHOST_TRACE_VERBOSITY=4", StringComparison.Ordinal) ||
            serialized.Contains("COREHOST_TRACEFILE=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("USERPROFILE=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("TEMP=", StringComparison.OrdinalIgnoreCase) ||
            serialized.Contains("TMP=", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("USER32_STAGE2_ENV_TRACE_POLICY_MISMATCH");

        if (!StringComparer.Ordinal.Equals(serialized, expectedSerialized))
            throw new InvalidOperationException("USER32_STAGE2_ENV_SERIALIZATION_MISMATCH");

        using var productionBlock = Create();
        if (productionBlock.Entries.Any(entry =>
                entry.StartsWith("COREHOST_", StringComparison.OrdinalIgnoreCase)))
            throw new InvalidOperationException("PRODUCTION_WORKER_ENV_CONTAINS_DIAGNOSTIC_TRACE");

        Console.WriteLine("USER32_STAGE2_COREHOST_TRACE_ENV=PASS");
        Console.WriteLine("USER32_STAGE2_NO_TRACEFILE_OR_TEMP=PASS");
        Console.WriteLine("PRODUCTION_WORKER_ENV_UNCHANGED=PASS");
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
