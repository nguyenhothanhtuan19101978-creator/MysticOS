export interface ExperimentSnapshot {
    readonly snapshotId: string;
    readonly runId: string;
    readonly createdAt: string;
    readonly contentHash: string;
    readonly payload: unknown;
}

export interface ExperimentSnapshotWriteFence {
    readonly runId: string;
    readonly leaseToken: string;
    readonly now: string;
}

export interface ExperimentSnapshotStore {
    append(snapshot: ExperimentSnapshot, fence?: ExperimentSnapshotWriteFence): Promise<void>;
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

/** Hash the canonical JSON representation of a snapshot payload. */
export async function hashExperimentSnapshotPayload(payload: unknown): Promise<string> {
    const canonicalPayload = canonicalize(payload);
    const bytes = new TextEncoder().encode(JSON.stringify(canonicalPayload));
    if (!globalThis.crypto?.subtle) {
        throw new Error("Web Crypto SHA-256 is unavailable in this runtime.");
    }
    const ownedBytes = new Uint8Array(bytes.byteLength);
    ownedBytes.set(bytes);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", ownedBytes.buffer);
    const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    return `sha256:${hex}`;
}

async function validateSnapshot(snapshot: ExperimentSnapshot): Promise<void> {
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
    const expectedHash = await hashExperimentSnapshotPayload(snapshot.payload);
    if (snapshot.contentHash.toLowerCase() !== expectedHash) {
        throw new Error("Snapshot content hash does not match its canonical payload.");
    }
}

async function verifyStoredSnapshot(snapshot: ExperimentSnapshot): Promise<ExperimentSnapshot> {
    await validateSnapshot(snapshot);
    return immutableCopy(snapshot);
}

/**
 * In-memory append-only reference implementation. Each write is detached from
 * caller-owned objects and frozen recursively before it enters the store.
 */
export class InMemoryExperimentSnapshotStore implements ExperimentSnapshotStore {
    private readonly snapshots = new Map<string, ExperimentSnapshot>();
    private readonly appendOrder: string[] = [];

    async append(snapshot: ExperimentSnapshot): Promise<void> {
        await validateSnapshot(snapshot);
        if (this.snapshots.has(snapshot.snapshotId)) {
            throw new Error("Duplicate snapshot identity: snapshots are append-only and immutable.");
        }

        const stored = immutableCopy(snapshot);
        this.snapshots.set(stored.snapshotId, stored);
        this.appendOrder.push(stored.snapshotId);
    }

    async get(snapshotId: string): Promise<ExperimentSnapshot | undefined> {
        const stored = this.snapshots.get(snapshotId);
        return stored ? verifyStoredSnapshot(stored) : undefined;
    }

    async listByRun(runId: string): Promise<readonly ExperimentSnapshot[]> {
        const result: ExperimentSnapshot[] = [];
        for (const snapshotId of this.appendOrder) {
            const snapshot = this.snapshots.get(snapshotId);
            if (snapshot?.runId === runId) result.push(await verifyStoredSnapshot(snapshot));
        }
        return Object.freeze(result);
    }
}
