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
    private static readonly System.Collections.Concurrent.ConcurrentBag<WindowsProcessIncarnationRegistry>
        RetainedUnresolvedRegistries = new();
    private bool retainedForUnresolvedCleanup;
    private string previousHash = new('0', 64);
    private long sequence = -1;
    private long lastLaunchGeneration;
    private bool disposed;
    private bool faulted;

    public WindowsProcessIncarnationRegistry(string journalPath)
        : this(journalPath, FileOptions.None)
    {
    }

    internal WindowsProcessIncarnationRegistry(string journalPath, FileOptions additionalFileOptions)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(journalPath);
        if (!Path.IsPathFullyQualified(journalPath))
            throw new ArgumentException("The incarnation journal path must be absolute.", nameof(journalPath));

        var fullPath = Path.GetFullPath(journalPath);
        var directory = Path.GetDirectoryName(fullPath);
        if (string.IsNullOrWhiteSpace(directory) || !Directory.Exists(directory))
            throw new DirectoryNotFoundException("The incarnation journal directory must already exist.");

        stream = new FileStream(fullPath, FileMode.OpenOrCreate, FileAccess.ReadWrite,
            FileShare.Read, 4096, FileOptions.WriteThrough | additionalFileOptions);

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

    public void RecordJobSessionReserved(Guid jobSessionId, string jobObjectName)
    {
        EnsureWritable();
        ArgumentException.ThrowIfNullOrWhiteSpace(jobObjectName);
        Append("job-session-reserved", new JobSessionReservationRecord(
            jobSessionId, SupervisorInstanceId, jobObjectName, DateTimeOffset.UtcNow));
    }

    public void RecordJobSessionStarted(Guid jobSessionId, string jobObjectName, uint limitFlags)
    {
        EnsureWritable();
        ArgumentException.ThrowIfNullOrWhiteSpace(jobObjectName);
        Append("job-session-started-v2", new JobSessionStartedRecord(
            jobSessionId, SupervisorInstanceId, jobObjectName, limitFlags, DateTimeOffset.UtcNow));
    }

    public void RecordJobSessionReservationAborted(Guid jobSessionId, string jobObjectName, string reason)
    {
        EnsureWritable();
        Append("job-session-reservation-aborted", new JobSessionReservationAbortedRecord(
            jobSessionId, jobObjectName, reason, DateTimeOffset.UtcNow));
    }

    public void RecordJobSessionCrashRecovered(
        Guid jobSessionId,
        string jobObjectName,
        string disposition,
        IReadOnlyList<ProcessSnapshot> verifiedProcesses,
        DateTimeOffset observedAt)
    {
        EnsureWritable();
        Append("job-session-crash-recovered", new JobSessionCrashRecoveredRecord(
            jobSessionId, jobObjectName, disposition, verifiedProcesses.ToArray(), observedAt));
    }

    public void RecordJobSessionRecoveryBlocked(Guid jobSessionId, string jobObjectName, string reason)
    {
        EnsureWritable();
        Append("job-session-recovery-blocked", new JobSessionRecoveryBlockedRecord(
            jobSessionId, jobObjectName, reason, DateTimeOffset.UtcNow));
    }

    public IReadOnlyList<UnfencedJobSession> ReadUnfencedJobSessions()
    {
        ThrowIfDisposed();
        var unresolved = new Dictionary<Guid, UnfencedJobSession>();
        foreach (var entry in entries)
        {
            switch (entry.Kind)
            {
                case "job-session-reserved":
                {
                    var reservation = DeserializePayload<JobSessionReservationRecord>(entry.Payload);
                    if (!unresolved.TryAdd(reservation.JobSessionId, new UnfencedJobSession(
                            reservation.JobSessionId, reservation.JobObjectName, false, 0, false, null)))
                        throw new InvalidDataException("A Job Object session ID was reserved more than once.");
                    break;
                }
                case "job-session-started-v2":
                {
                    var started = DeserializePayload<JobSessionStartedRecord>(entry.Payload);
                    if (!unresolved.TryGetValue(started.JobSessionId, out var reservation) ||
                        !StringComparer.Ordinal.Equals(reservation.JobObjectName, started.JobObjectName))
                        throw new InvalidDataException("A Job Object start record has no matching reservation.");
                    unresolved[started.JobSessionId] = reservation with
                    {
                        WasStarted = true,
                        LimitFlags = started.LimitFlags
                    };
                    break;
                }
                case "job-session-started":
                {
                    var legacy = DeserializePayload<JobSessionRecord>(entry.Payload);
                    unresolved[legacy.JobSessionId] = new UnfencedJobSession(
                        legacy.JobSessionId, string.Empty, true, 0, false, null);
                    break;
                }
                case "job-session-recovery-blocked":
                {
                    var blocked = DeserializePayload<JobSessionRecoveryBlockedRecord>(entry.Payload);
                    if (unresolved.TryGetValue(blocked.JobSessionId, out var previous))
                        unresolved[blocked.JobSessionId] = previous with
                        {
                            RecoveryBlocked = true,
                            RecoveryBlockReason = blocked.Reason
                        };
                    else
                        unresolved[blocked.JobSessionId] = new UnfencedJobSession(
                            blocked.JobSessionId, blocked.JobObjectName, true, 0, true, blocked.Reason);
                    break;
                }
                case "job-session-reservation-aborted":
                {
                    var aborted = DeserializePayload<JobSessionReservationAbortedRecord>(entry.Payload);
                    unresolved.Remove(aborted.JobSessionId);
                    break;
                }
                case "job-fenced":
                {
                    var fenced = DeserializePayload<JobFenceRecord>(entry.Payload);
                    unresolved.Remove(fenced.JobSessionId);
                    break;
                }
                case "job-session-crash-recovered":
                {
                    var recovered = DeserializePayload<JobSessionCrashRecoveredRecord>(entry.Payload);
                    unresolved.Remove(recovered.JobSessionId);
                    break;
                }
            }
        }

        return unresolved.Values.OrderBy(session => session.JobSessionId).ToArray();
    }

    public void RecordProcessAdmitted(Guid jobSessionId, AdmittedProcess process)
    {
        EnsureWritable();
        Append("process-admitted", new ProcessAdmissionRecord(jobSessionId, SupervisorInstanceId,
            process.ProcessId, process.CreationFileTime, process.LaunchGeneration, DateTimeOffset.UtcNow));
    }

    public IReadOnlyList<ProcessSnapshot> ReadJobSessionAdmittedProcesses(Guid jobSessionId)
    {
        ThrowIfDisposed();
        var admitted = new Dictionary<(uint ProcessId, long CreationFileTime, long LaunchGeneration), ProcessSnapshot>();
        foreach (var entry in entries)
        {
            if (entry.Kind == "process-admitted")
            {
                var record = DeserializePayload<ProcessAdmissionRecord>(entry.Payload);
                if (record.JobSessionId == jobSessionId)
                {
                    var key = (record.ProcessId, record.CreationFileTime, record.LaunchGeneration);
                    admitted[key] = new ProcessSnapshot(record.ProcessId, record.CreationFileTime, record.LaunchGeneration);
                }
            }
            else if (entry.Kind == "process-launch-aborted")
            {
                var record = DeserializePayload<ProcessLaunchAbortedRecord>(entry.Payload);
                if (record.JobSessionId == jobSessionId)
                    admitted.Remove((record.ProcessId, record.CreationFileTime, record.LaunchGeneration));
            }
        }

        return admitted.Values.OrderBy(process => process.LaunchGeneration).ToArray();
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
                    case "job-session-reserved":
                    case "job-session-started-v2":
                    case "job-session-reservation-aborted":
                    case "job-session-crash-recovered":
                    case "job-session-recovery-blocked":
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

    internal void RetainForUnresolvedCleanup()
    {
        if (disposed)
            throw new ObjectDisposedException(nameof(WindowsProcessIncarnationRegistry));
        if (retainedForUnresolvedCleanup) return;
        retainedForUnresolvedCleanup = true;
        RetainedUnresolvedRegistries.Add(this);
    }

    public void Dispose()
    {
        if (disposed || retainedForUnresolvedCleanup) return;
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
    public sealed record JobSessionReservationRecord(
        Guid JobSessionId, Guid SupervisorInstanceId, string JobObjectName, DateTimeOffset ReservedAtUtc);
    public sealed record JobSessionStartedRecord(
        Guid JobSessionId, Guid SupervisorInstanceId, string JobObjectName, uint LimitFlags, DateTimeOffset StartedAtUtc);
    public sealed record JobSessionReservationAbortedRecord(
        Guid JobSessionId, string JobObjectName, string Reason, DateTimeOffset AbortedAtUtc);
    public sealed record JobSessionCrashRecoveredRecord(
        Guid JobSessionId,
        string JobObjectName,
        string Disposition,
        ProcessSnapshot[] VerifiedProcesses,
        DateTimeOffset ObservedAtUtc);
    public sealed record JobSessionRecoveryBlockedRecord(
        Guid JobSessionId, string JobObjectName, string Reason, DateTimeOffset BlockedAtUtc);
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

public sealed record UnfencedJobSession(
    Guid JobSessionId,
    string JobObjectName,
    bool WasStarted,
    uint LimitFlags,
    bool RecoveryBlocked,
    string? RecoveryBlockReason);
