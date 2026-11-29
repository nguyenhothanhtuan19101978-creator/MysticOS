export interface ExperimentSnapshot {
    readonly snapshotId: string;
    readonly runId: string;
    readonly createdAt: string;
    readonly contentHash: string;
    readonly payload: unknown;
}

export interface ExperimentSnapshotStore {
    append(snapshot: ExperimentSnapshot): Promise<void>;
    get(snapshotId: string): Promise<ExperimentSnapshot | undefined>;
    listByRun(runId: string): Promise<readonly ExperimentSnapshot[]>;
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function canonicalize(value: unknown, path = "payload"): unknown {
    if (value === null || typeof value === "string" || typeof value === "boolean") return value;
    if (typeof value === "number") {
        if (!Number.isFinite(value)) throw new Error(`${path} must not contain a non-finite number.`);
        return value;
    }
    if (Array.isArray(value)) {
        return value.map((item, index) => canonicalize(item, `${path}[${index}]`));
    }
    if (!isRecord(value)) throw new Error(`${path} contains an unsupported value.`);

    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
        throw new Error(`${path} must contain only plain objects.`);
    }

    return Object.keys(value).sort().reduce<Record<string, unknown>>((result, key) => {
        if (value[key] === undefined) throw new Error(`${path}.${key} must not be undefined.`);
        result[key] = canonicalize(value[key], `${path}.${key}`);
        return result;
    }, {});
}

function deepFreeze<T>(value: T): T {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        for (const child of Object.values(value as Record<string, unknown>)) {
            deepFreeze(child);
        }
        Object.freeze(value);
    }
    return value;
}

function immutableCopy(snapshot: ExperimentSnapshot): ExperimentSnapshot {
    const canonical = canonicalize(snapshot) as ExperimentSnapshot;
    return deepFreeze(JSON.parse(JSON.stringify(canonical)) as ExperimentSnapshot);
}

function validateSnapshot(snapshot: ExperimentSnapshot): void {
    if (!isRecord(snapshot)) throw new Error("Snapshot must be an object.");
    for (const field of ["snapshotId", "runId"] as const) {
        if (typeof snapshot[field] !== "string" || snapshot[field].trim().length === 0) {
            throw new Error(`${field} is required.`);
        }
    }
    if (typeof snapshot.createdAt !== "string" ||
        !Number.isFinite(Date.parse(snapshot.createdAt)) ||
        new Date(Date.parse(snapshot.createdAt)).toISOString() !== snapshot.createdAt) {
        throw new Error("createdAt must be a valid canonical ISO timestamp.");
    }
    if (typeof snapshot.contentHash !== "string" || !SHA256_PATTERN.test(snapshot.contentHash)) {
        throw new Error("Snapshot content hash must be a SHA-256 hash.");
    }
    canonicalize(snapshot.payload);
}

/**
 * In-memory append-only reference implementation. Each write is detached from
 * caller-owned objects and frozen recursively before it enters the store.
 */
export class InMemoryExperimentSnapshotStore implements ExperimentSnapshotStore {
    private readonly snapshots = new Map<string, ExperimentSnapshot>();
    private readonly appendOrder: string[] = [];

    async append(snapshot: ExperimentSnapshot): Promise<void> {
        validateSnapshot(snapshot);
        if (this.snapshots.has(snapshot.snapshotId)) {
            throw new Error("Duplicate snapshot identity: snapshots are append-only and immutable.");
        }

        const stored = immutableCopy(snapshot);
        this.snapshots.set(stored.snapshotId, stored);
        this.appendOrder.push(stored.snapshotId);
    }

    async get(snapshotId: string): Promise<ExperimentSnapshot | undefined> {
        const stored = this.snapshots.get(snapshotId);
        return stored ? immutableCopy(stored) : undefined;
    }

    async listByRun(runId: string): Promise<readonly ExperimentSnapshot[]> {
        const result: ExperimentSnapshot[] = [];
        for (const snapshotId of this.appendOrder) {
            const snapshot = this.snapshots.get(snapshotId);
            if (snapshot?.runId === runId) result.push(immutableCopy(snapshot));
        }
        return Object.freeze(result);
    }
}
