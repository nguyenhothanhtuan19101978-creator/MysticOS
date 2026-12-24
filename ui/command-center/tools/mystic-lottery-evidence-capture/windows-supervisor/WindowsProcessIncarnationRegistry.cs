using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Win32;

namespace MysticOS.WindowsSupervisor;

public sealed class WindowsProcessIncarnationRegistry : IDisposable
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly FileStream stream;
    private readonly List<JournalEntry> entries = [];
    private string previousHash = new('0', 64);
    private long sequence = -1;
    private long lastLaunchGeneration;
    private bool disposed;
    private bool faulted;

    public WindowsProcessIncarnationRegistry(string journalPath)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(journalPath);
        if (!Path.IsPathFullyQualified(journalPath))
            throw new ArgumentException("The incarnation journal path must be absolute.", nameof(journalPath));

        var fullPath = Path.GetFullPath(journalPath);
        var directory = Path.GetDirectoryName(fullPath);
        if (string.IsNullOrWhiteSpace(directory) || !Directory.Exists(directory))
            throw new DirectoryNotFoundException("The incarnation journal directory must already exist.");

        stream = new FileStream(fullPath, FileMode.OpenOrCreate, FileAccess.ReadWrite,
            FileShare.Read, 4096, FileOptions.WriteThrough);

        try
        {
            if (stream.Length == 0)
            {
                HostId = ReadHostId();
                Append("header", new RegistryHeader(1, HostId));
            }
            else
            {
                LoadAndVerify();
                var currentHostId = ReadHostId();
                if (!StringComparer.Ordinal.Equals(HostId, currentHostId))
                    throw new InvalidDataException("The journal belongs to a different Windows host identity.");
            }

            var bootTimeUtcTicks = GetBootTimeUtcTicks();
            var currentBootSessionId = ReadBootSessionId(HostId, bootTimeUtcTicks);
            if (!StringComparer.Ordinal.Equals(BootSessionId, currentBootSessionId))
            {
                Append("boot-session", new BootSessionRecord(currentBootSessionId, bootTimeUtcTicks));
                BootSessionId = currentBootSessionId;
            }

            SupervisorInstanceId = Guid.NewGuid();
            Append("supervisor-started", new SupervisorStartedRecord(SupervisorInstanceId, DateTimeOffset.UtcNow));
        }
        catch
        {
            stream.Dispose();
            throw;
        }
    }

    public string HostId { get; private set; } = string.Empty;
    public string BootSessionId { get; private set; } = string.Empty;
    public Guid SupervisorInstanceId { get; }

    public long ReserveLaunchGeneration(Guid jobSessionId)
    {
        EnsureWritable();
        var generation = checked(lastLaunchGeneration + 1);
        Append("launch-reserved", new LaunchReservedRecord(jobSessionId, generation, DateTimeOffset.UtcNow));
        lastLaunchGeneration = generation;
        return generation;
    }

    public void RecordJobSessionStarted(Guid jobSessionId)
    {
        EnsureWritable();
        Append("job-session-started", new JobSessionRecord(jobSessionId, SupervisorInstanceId, DateTimeOffset.UtcNow));
    }

    public void RecordProcessAdmitted(Guid jobSessionId, AdmittedProcess process)
    {
        EnsureWritable();
        Append("process-admitted", new ProcessAdmissionRecord(jobSessionId, SupervisorInstanceId,
            process.ProcessId, process.CreationFileTime, process.LaunchGeneration, DateTimeOffset.UtcNow));
    }

    public void RecordProcessLaunchAborted(Guid jobSessionId, AdmittedProcess process)
    {
        EnsureWritable();
        Append("process-launch-aborted", new ProcessLaunchAbortedRecord(jobSessionId,
            process.ProcessId, process.CreationFileTime, process.LaunchGeneration, DateTimeOffset.UtcNow));
    }

    public void RecordFenceObservation(Guid jobSessionId, long closedLaunchGeneration,
        IReadOnlyList<ProcessSnapshot> processes, DateTimeOffset observedAt)
    {
        EnsureWritable();
        Append("job-fenced", new JobFenceRecord(jobSessionId, SupervisorInstanceId,
            closedLaunchGeneration, processes.ToArray(), observedAt));
    }

    public RegistrySnapshot ReadSnapshot()
    {
        ThrowIfDisposed();
        var kinds = entries.Select(entry => entry.Kind).ToArray();
        return new RegistrySnapshot(HostId, BootSessionId, SupervisorInstanceId,
            lastLaunchGeneration, kinds, kinds.Count(kind => kind == "process-admitted"),
            kinds.Count(kind => kind == "job-fenced"));
    }

    private void LoadAndVerify()
    {
        stream.Position = 0;
        using var reader = new StreamReader(stream, new UTF8Encoding(false, true),
            detectEncodingFromByteOrderMarks: false, bufferSize: 4096, leaveOpen: true);
        var content = reader.ReadToEnd();
        if (content.Length == 0 || !content.EndsWith('\n'))
            throw new InvalidDataException("The incarnation journal has a missing or truncated final record.");

        var lines = content.Split('\n');
        var expectedHash = new string('0', 64);
        long expectedSequence = 0;
        string? lastBootSessionId = null;

        foreach (var line in lines[..^1])
        {
            if (line.Length == 0)
                throw new InvalidDataException("The incarnation journal contains an empty record.");

            var entry = JsonSerializer.Deserialize<JournalEntry>(line, JsonOptions)
                ?? throw new InvalidDataException("The incarnation journal contains invalid JSON.");
            if (entry.Sequence != expectedSequence ||
                !StringComparer.Ordinal.Equals(entry.PreviousHash, expectedHash) ||
                !FixedTimeHashEquals(entry.Hash, ComputeHash(entry.Sequence, entry.Kind,
                    entry.Payload, entry.PreviousHash)))
                throw new InvalidDataException("The incarnation journal hash chain is invalid.");

            if (expectedSequence == 0)
            {
                if (entry.Kind != "header")
                    throw new InvalidDataException("The incarnation journal header is missing.");
                var header = DeserializePayload<RegistryHeader>(entry.Payload);
                if (header.SchemaVersion != 1 || string.IsNullOrWhiteSpace(header.HostId))
                    throw new InvalidDataException("The incarnation journal header is unsupported.");
                HostId = header.HostId;
            }
            else
            {
                switch (entry.Kind)
                {
                    case "boot-session":
                        lastBootSessionId = DeserializePayload<BootSessionRecord>(entry.Payload).BootSessionId;
                        break;
                    case "launch-reserved":
                        var reservation = DeserializePayload<LaunchReservedRecord>(entry.Payload);
                        if (reservation.Generation != lastLaunchGeneration + 1)
                            throw new InvalidDataException("Launch generations are not strictly monotonic.");
                        lastLaunchGeneration = reservation.Generation;
                        break;
                    case "supervisor-started":
                    case "job-session-started":
                    case "process-admitted":
                    case "process-launch-aborted":
                    case "job-fenced":
                        break;
                    default:
                        throw new InvalidDataException($"Unknown incarnation journal event: {entry.Kind}");
                }
            }

            entries.Add(entry);
            expectedHash = entry.Hash;
            expectedSequence++;
        }

        if (entries.Count == 0 || string.IsNullOrWhiteSpace(HostId) ||
            string.IsNullOrWhiteSpace(lastBootSessionId))
            throw new InvalidDataException("The incarnation journal is incomplete.");

        BootSessionId = lastBootSessionId;
        sequence = expectedSequence - 1;
        previousHash = expectedHash;
        stream.Position = stream.Length;
    }

    private void Append<T>(string kind, T payload)
    {
        EnsureWritable();
        var payloadJson = JsonSerializer.Serialize(payload, JsonOptions);
        var nextSequence = checked(sequence + 1);
        var hash = ComputeHash(nextSequence, kind, payloadJson, previousHash);
        var entry = new JournalEntry(nextSequence, kind, payloadJson, previousHash, hash);
        var bytes = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(entry, JsonOptions) + "\n");

        try
        {
            stream.Position = stream.Length;
            stream.Write(bytes);
            stream.Flush(flushToDisk: true);
            entries.Add(entry);
            sequence = nextSequence;
            previousHash = hash;
        }
        catch
        {
            faulted = true;
            throw;
        }
    }

    private static T DeserializePayload<T>(string payload) =>
        JsonSerializer.Deserialize<T>(payload, JsonOptions)
        ?? throw new InvalidDataException("The incarnation journal payload is invalid.");

    private static string ComputeHash(long sequence, string kind, string payload, string previous) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(
            $"{sequence}\n{kind}\n{payload}\n{previous}")));

    private static bool FixedTimeHashEquals(string left, string right)
    {
        try
        {
            return CryptographicOperations.FixedTimeEquals(Convert.FromHexString(left), Convert.FromHexString(right));
        }
        catch (FormatException)
        {
            return false;
        }
    }

    private static string ReadHostId()
    {
        using var key = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\Microsoft\Cryptography", writable: false);
        var machineGuid = key?.GetValue("MachineGuid") as string;
        if (string.IsNullOrWhiteSpace(machineGuid))
            throw new InvalidOperationException("Windows MachineGuid is unavailable; host identity cannot be established.");

        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(
            $"MysticOS.WindowsSupervisor.HostId.v1:{machineGuid}")));
    }

    private static string ReadBootSessionId(string hostId, long bootTicks) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(
            $"MysticOS.WindowsSupervisor.BootSession.v1:{hostId}:{bootTicks}")));

    private static long GetBootTimeUtcTicks()
    {
        var uptimeMilliseconds = checked((long)GetTickCount64());
        var rawTicks = DateTimeOffset.UtcNow.UtcDateTime.Ticks -
            checked(uptimeMilliseconds * TimeSpan.TicksPerMillisecond);
        var second = TimeSpan.TicksPerSecond;
        return checked(((rawTicks + second / 2) / second) * second);
    }

    private void EnsureWritable()
    {
        ThrowIfDisposed();
        if (faulted)
            throw new InvalidOperationException("The incarnation journal is faulted; writes are disabled.");
    }

    private void ThrowIfDisposed()
    {
        if (disposed) throw new ObjectDisposedException(nameof(WindowsProcessIncarnationRegistry));
    }

    public void Dispose()
    {
        if (disposed) return;
        disposed = true;
        stream.Dispose();
    }

    [System.Runtime.InteropServices.DllImport("kernel32.dll")]
    private static extern ulong GetTickCount64();

    public sealed record JournalEntry(long Sequence, string Kind, string Payload, string PreviousHash, string Hash);
    public sealed record RegistryHeader(int SchemaVersion, string HostId);
    public sealed record BootSessionRecord(string BootSessionId, long BootTimeUtcTicks);
    public sealed record SupervisorStartedRecord(Guid SupervisorInstanceId, DateTimeOffset StartedAtUtc);
    public sealed record LaunchReservedRecord(Guid JobSessionId, long Generation, DateTimeOffset ReservedAtUtc);
    public sealed record JobSessionRecord(Guid JobSessionId, Guid SupervisorInstanceId, DateTimeOffset StartedAtUtc);
    public sealed record ProcessAdmissionRecord(Guid JobSessionId, Guid SupervisorInstanceId,
        uint ProcessId, long CreationFileTime, long LaunchGeneration, DateTimeOffset AdmittedAtUtc);
    public sealed record ProcessLaunchAbortedRecord(Guid JobSessionId, uint ProcessId,
        long CreationFileTime, long LaunchGeneration, DateTimeOffset AbortedAtUtc);
    public sealed record JobFenceRecord(Guid JobSessionId, Guid SupervisorInstanceId,
        long ClosedLaunchGeneration, ProcessSnapshot[] Processes, DateTimeOffset ObservedAtUtc);
}

public sealed record RegistrySnapshot(string HostId, string BootSessionId,
    Guid SupervisorInstanceId, long LastLaunchGeneration, IReadOnlyList<string> EventKinds,
    int AdmittedProcessCount, int FenceObservationCount);
