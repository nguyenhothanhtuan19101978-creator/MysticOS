import {
    validateExperimentRunRecord,
    type ExperimentRunRecord
} from "./ExperimentRunContracts";
import {
    hashExperimentSnapshotPayload,
    type ExperimentSnapshot,
    type ExperimentSnapshotStore,
    type ExperimentSnapshotWriteFence
} from "./ImmutableSnapshotStore";
import {
    type ExperimentRunClaim,
    type ExperimentRunStore
} from "./ExperimentRunStore";
import { assertNondecreasingLeaseTime, parseCanonicalLeaseTimestamp } from "./LeaseClock";

interface StoredRun {
    readonly runId: string;
    readonly requestHash: string;
    readonly run: ExperimentRunRecord;
    readonly leaseToken: string | null;
    readonly leaseExpiresAt: number;
    /** Missing only on legacy rows written before monotonic clock fencing. */
    readonly lastObservedAt?: number;
}

export interface IndexedDbExperimentPersistenceOptions {
    readonly databaseName?: string;
    readonly version?: number;
    readonly indexedDBFactory?: IDBFactory;
    /** Deterministic fault-injection seam for verifying IndexedDB transaction rollback. */
    readonly beforeAppendCommit?: () => void;
}

/** Exclusive position in newest-first run history, ordered by createdAt then runId. */
export interface ExperimentRunHistoryCursor {
    readonly createdAt: string;
    readonly runId: string;
}

/** One bounded run-history page and the exclusive cursor for the next page. */
export interface ExperimentRunHistoryPage {
    readonly runs: readonly ExperimentRunRecord[];
    readonly nextCursor: ExperimentRunHistoryCursor | null;
}

const DEFAULT_DATABASE = "mysticos-mystic-number-lab-research";
const DEFAULT_VERSION = 2;
const RUNS_STORE = "experiment-runs";
const SNAPSHOTS_STORE = "experiment-snapshots";

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("Experiment persistence request failed."));
    });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error ?? new Error("Experiment persistence transaction aborted."));
        transaction.onerror = () => reject(transaction.error ?? new Error("Experiment persistence transaction failed."));
    });
}

function requestIdentity(run: ExperimentRunRecord): ExperimentRunRecord {
    return {
        schemaVersion: run.schemaVersion,
        runId: run.runId,
        experimentId: run.experimentId,
        status: "queued",
        createdAt: run.createdAt,
        dataset: run.dataset,
        codeVersion: run.codeVersion,
        runtime: run.runtime,
        configuration: run.configuration,
        artifacts: []
    };
}

function isStoredRun(value: unknown): value is StoredRun {
    if (!value || typeof value !== "object") return false;
    const record = value as Record<string, unknown>;
    if (typeof record.runId !== "string" || typeof record.requestHash !== "string" ||
        !/^sha256:[a-f0-9]{64}$/i.test(record.requestHash) ||
        (record.leaseToken !== null && typeof record.leaseToken !== "string") ||
        typeof record.leaseExpiresAt !== "number" || !Number.isFinite(record.leaseExpiresAt) ||
        (record.lastObservedAt !== undefined &&
            (typeof record.lastObservedAt !== "number" || !Number.isFinite(record.lastObservedAt)))) {
        return false;
    }
    try {
        const run = validateExperimentRunRecord(record.run);
        return run.runId === record.runId;
    } catch {
        return false;
    }
}

function stableSerialize(value: unknown): string {
    if (Array.isArray(value)) return `[${value.map(stableSerialize).join(",")}]`;
    if (value && typeof value === "object") {
        const record = value as Record<string, unknown>;
        return `{${Object.keys(record).sort().map(key =>
            `${JSON.stringify(key)}:${stableSerialize(record[key])}`
        ).join(",")}}`;
    }
    return JSON.stringify(value) ?? "undefined";
}

async function verifySnapshot(value: unknown): Promise<ExperimentSnapshot> {
    if (!value || typeof value !== "object") throw new Error("Malformed persisted experiment snapshot.");
    const snapshot = value as ExperimentSnapshot;
    if (typeof snapshot.snapshotId !== "string" || !snapshot.snapshotId.trim() ||
        typeof snapshot.runId !== "string" || !snapshot.runId.trim() ||
        typeof snapshot.createdAt !== "string" ||
        !Number.isFinite(Date.parse(snapshot.createdAt)) ||
        new Date(Date.parse(snapshot.createdAt)).toISOString() !== snapshot.createdAt ||
        typeof snapshot.contentHash !== "string" ||
        !/^sha256:[a-f0-9]{64}$/i.test(snapshot.contentHash)) {
        throw new Error("Malformed persisted experiment snapshot metadata.");
    }
    const expected = await hashExperimentSnapshotPayload(snapshot.payload);
    if (snapshot.contentHash.toLowerCase() !== expected) {
        throw new Error("Persisted experiment snapshot hash mismatch.");
    }
    return Object.freeze(JSON.parse(JSON.stringify(snapshot)) as ExperimentSnapshot);
}

function validateTransition(previous: ExperimentRunRecord, next: ExperimentRunRecord): void {
    const sameIdentity = previous.schemaVersion === next.schemaVersion &&
        previous.runId === next.runId &&
        previous.experimentId === next.experimentId &&
        previous.createdAt === next.createdAt &&
        JSON.stringify(previous.dataset) === JSON.stringify(next.dataset) &&
        JSON.stringify(previous.codeVersion) === JSON.stringify(next.codeVersion) &&
        JSON.stringify(previous.runtime) === JSON.stringify(next.runtime) &&
        JSON.stringify(previous.configuration) === JSON.stringify(next.configuration);
    if (!sameIdentity) throw new Error("Experiment run immutable identity cannot change.");
    const allowed = previous.status === "queued"
        ? next.status === "queued" || next.status === "running"
        : previous.status === "running"
            ? next.status === "running" || next.status === "completed" ||
              next.status === "partial" || next.status === "failed"
            : false;
    if (!allowed) throw new Error("Invalid or backwards experiment run lifecycle transition.");
    if (previous.startedAt && next.startedAt !== previous.startedAt) {
        throw new Error("Experiment run startedAt is immutable once assigned.");
    }
    for (let index = 0; index < previous.artifacts.length; index += 1) {
        const prior = previous.artifacts[index]!;
        const retained = next.artifacts[index];
        if (!retained || JSON.stringify(retained) !== JSON.stringify(prior)) {
            throw new Error("Persisted experiment artifacts are append-only and must retain their original order.");
        }
    }
}

async function verifyTerminalRunArtifactSnapshotBijection(
    run: ExperimentRunRecord,
    snapshots: readonly ExperimentSnapshot[]
): Promise<void> {
    if (snapshots.length !== run.artifacts.length) {
        throw new Error("Terminal run history artifact references do not match persisted snapshots.");
    }
    const snapshotsById = new Map<string, ExperimentSnapshot>();
    for (const snapshot of snapshots) {
        if (snapshot.runId !== run.runId || snapshotsById.has(snapshot.snapshotId)) {
            throw new Error("Terminal run history contains an invalid or duplicate snapshot.");
        }
        snapshotsById.set(snapshot.snapshotId, snapshot);
    }
    const artifactIds = new Set<string>();
    for (const artifact of run.artifacts) {
        if (artifactIds.has(artifact.artifactId)) {
            throw new Error("Terminal run history contains duplicate artifact references.");
        }
        artifactIds.add(artifact.artifactId);
        const snapshot = snapshotsById.get(artifact.artifactId);
        if (!snapshot || snapshot.contentHash.toLowerCase() !== artifact.contentHash.toLowerCase()) {
            throw new Error("Terminal run history artifact reference does not match its snapshot.");
        }
    }
    if (artifactIds.size !== snapshotsById.size ||
        [...snapshotsById.keys()].some(snapshotId => !artifactIds.has(snapshotId))) {
        throw new Error("Terminal run history artifact references are not a one-to-one match with snapshots.");
    }
}

function isTerminalRun(run: ExperimentRunRecord): boolean {
    return run.status === "completed" || run.status === "partial" || run.status === "failed";
}

export class IndexedDbExperimentPersistence implements ExperimentSnapshotStore {
    private readonly factory: IDBFactory;
    private readonly databaseName: string;
    private readonly version: number;
    private readonly beforeAppendCommit?: () => void;
    private databasePromise: Promise<IDBDatabase> | undefined;

    constructor(options: IndexedDbExperimentPersistenceOptions = {}) {
        const factory = options.indexedDBFactory ?? globalThis.indexedDB;
        if (!factory) throw new Error("IndexedDB is unavailable; durable experiment persistence cannot start.");
        this.factory = factory;
        this.databaseName = options.databaseName ?? DEFAULT_DATABASE;
        this.version = options.version ?? DEFAULT_VERSION;
        this.beforeAppendCommit = options.beforeAppendCommit;
        if (!Number.isSafeInteger(this.version) || this.version < DEFAULT_VERSION) {
            throw new Error(`IndexedDB experiment persistence version must be at least schema version ${DEFAULT_VERSION}.`);
        }
    }

    private open(): Promise<IDBDatabase> {
        if (this.databasePromise) return this.databasePromise;
        this.databasePromise = new Promise((resolve, reject) => {
            const request = this.factory.open(this.databaseName, this.version);
            let settled = false;
            request.onupgradeneeded = () => {
                const database = request.result;
                const runs = database.objectStoreNames.contains(RUNS_STORE)
                    ? request.transaction!.objectStore(RUNS_STORE)
                    : database.createObjectStore(RUNS_STORE, { keyPath: "runId" });
                if (!runs.indexNames.contains("byCreatedAtAndRunId")) {
                    runs.createIndex("byCreatedAtAndRunId", ["run.createdAt", "runId"], { unique: true });
                }
                if (!database.objectStoreNames.contains(SNAPSHOTS_STORE)) {
                    const snapshots = database.createObjectStore(SNAPSHOTS_STORE, { keyPath: "snapshotId" });
                    snapshots.createIndex("byRunId", "runId", { unique: false });
                }
            };
            request.onsuccess = () => {
                const database = request.result;
                database.onversionchange = () => {
                    database.close();
                    this.databasePromise = undefined;
                };
                if (settled) {
                    database.close();
                    return;
                }
                settled = true;
                resolve(database);
            };
            request.onerror = () => {
                if (settled) return;
                settled = true;
                this.databasePromise = undefined;
                reject(request.error ?? new Error("Unable to open durable experiment persistence."));
            };
            request.onblocked = () => {
                // A blocked upgrade may still later succeed after other tabs close.
                // Reject now, and close the eventual connection in onsuccess.
                if (settled) return;
                settled = true;
                this.databasePromise = undefined;
                reject(new Error("Opening durable experiment persistence is blocked by another connection."));
            };
        });
        return this.databasePromise;
    }

    async claim(input: {
        readonly run: ExperimentRunRecord;
        readonly requestHash: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
        readonly token: string;
    }): Promise<ExperimentRunClaim> {
        const run = validateExperimentRunRecord(input.run);
        const timestamp = parseCanonicalLeaseTimestamp(input.now);
        if (!/^sha256:[a-f0-9]{64}$/i.test(input.requestHash) ||
            !Number.isFinite(timestamp) || !Number.isSafeInteger(input.leaseMilliseconds) ||
            input.leaseMilliseconds <= 0 || !input.token.trim()) {
            throw new Error("Durable run claim requires a valid request hash, timestamp, lease and token.");
        }
        const database = await this.open();
        const transaction = database.transaction(RUNS_STORE, "readwrite");
        const done = transactionDone(transaction);
        const store = transaction.objectStore(RUNS_STORE);
        const existingValue = await requestResult(store.get(run.runId));
        if (existingValue === undefined) {
            const stored: StoredRun = {
                runId: run.runId,
                requestHash: input.requestHash.toLowerCase(),
                run,
                leaseToken: input.token,
                leaseExpiresAt: timestamp + input.leaseMilliseconds,
                lastObservedAt: timestamp
            };
            store.add(stored);
            await done;
            return { kind: "acquired", token: input.token, run };
        }
        if (!isStoredRun(existingValue)) {
            transaction.abort();
            await done.catch(() => undefined);
            throw new Error("Malformed durable experiment run record.");
        }
        const existing = existingValue;
        if (existing.requestHash.toLowerCase() !== input.requestHash.toLowerCase()) {
            await done;
            return { kind: "conflict", run: existing.run };
        }
        // A matching stored fingerprint must still describe the immutable
        // identity supplied by this claimant. Do this before busy/terminal
        // returns so a tampered run record cannot bypass getRun/listRuns checks.
        if (JSON.stringify(requestIdentity(existing.run)) !== JSON.stringify(requestIdentity(run))) {
            transaction.abort();
            await done.catch(() => undefined);
            throw new Error("Persisted experiment run identity does not match its reserved request.");
        }
        if (existing.run.status === "completed" || existing.run.status === "partial" ||
            existing.run.status === "failed") {
            await done;
            return { kind: "terminal", run: existing.run };
        }
        if (existing.lastObservedAt !== undefined) {
            try {
                assertNondecreasingLeaseTime(timestamp, existing.lastObservedAt);
            } catch (error) {
                transaction.abort();
                await done.catch(() => undefined);
                throw error;
            }
        } else if (existing.leaseToken && existing.leaseExpiresAt > timestamp) {
            // Legacy lease rows have no clock watermark. Keep them busy until
            // their original expiry, then allow a fenced takeover.
            await done;
            return { kind: "busy", run: existing.run };
        }
        if (existing.leaseToken && existing.leaseExpiresAt > timestamp) {
            store.put({ ...existing, lastObservedAt: timestamp });
            await done;
            return { kind: "busy", run: existing.run };
        }
        store.put({
            ...existing,
            leaseToken: input.token,
            leaseExpiresAt: timestamp + input.leaseMilliseconds,
            lastObservedAt: timestamp
        } satisfies StoredRun);
        await done;
        return { kind: "acquired", token: input.token, run: existing.run };
    }

    async save(input: {
        readonly run: ExperimentRunRecord;
        readonly token: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
    }): Promise<void> {
        const run = validateExperimentRunRecord(input.run);
        const timestamp = parseCanonicalLeaseTimestamp(input.now);
        if (!Number.isFinite(timestamp) || !Number.isSafeInteger(input.leaseMilliseconds) ||
            input.leaseMilliseconds <= 0 || !input.token.trim()) {
            throw new Error("Durable run update requires a valid timestamp, lease and token.");
        }
        const requestHash = await hashExperimentSnapshotPayload(requestIdentity(run));
        const database = await this.open();

        // Verify artifact payload hashes outside the read/write transaction:
        // WebCrypto awaits can let IndexedDB auto-commit an otherwise idle
        // transaction. Re-read and byte-compare the verified records inside
        // the write transaction so the check is still race-safe.
        const artifactSnapshotValues = new Map<string, ExperimentSnapshot>();
        if (run.artifacts.length > 0) {
            const preflight = database.transaction(SNAPSHOTS_STORE, "readonly");
            const preflightDone = transactionDone(preflight);
            const preflightStore = preflight.objectStore(SNAPSHOTS_STORE);
            const preflightValues = await Promise.all(run.artifacts.map(artifact =>
                requestResult(preflightStore.get(artifact.artifactId))
            ));
            await preflightDone;
            for (let index = 0; index < run.artifacts.length; index += 1) {
                const artifact = run.artifacts[index]!;
                const snapshotValue = preflightValues[index];
                if (!snapshotValue) throw new Error(`Artifact snapshot "${artifact.artifactId}" is missing.`);
                const verified = await verifySnapshot(snapshotValue);
                if (verified.snapshotId !== artifact.artifactId ||
                    verified.runId !== run.runId || verified.contentHash !== artifact.contentHash) {
                    throw new Error(`Artifact snapshot "${artifact.artifactId}" does not match its run reference.`);
                }
                artifactSnapshotValues.set(artifact.artifactId, verified);
            }
        }

        const terminalSnapshotValues: unknown[] | undefined = isTerminalRun(run)
            ? await (async () => {
                const preflight = database.transaction(SNAPSHOTS_STORE, "readonly");
                const preflightDone = transactionDone(preflight);
                const values = await requestResult(
                    preflight.objectStore(SNAPSHOTS_STORE).index("byRunId").getAll(run.runId)
                );
                await preflightDone;
                const verified = await Promise.all((values as unknown[]).map(verifySnapshot));
                await verifyTerminalRunArtifactSnapshotBijection(run, verified);
                return values as unknown[];
            })()
            : undefined;

        const transaction = database.transaction([RUNS_STORE, SNAPSHOTS_STORE], "readwrite");
        const done = transactionDone(transaction);
        const runs = transaction.objectStore(RUNS_STORE);
        const snapshots = transaction.objectStore(SNAPSHOTS_STORE);
        try {
            const value = await requestResult(runs.get(run.runId));
            if (!isStoredRun(value)) throw new Error("Durable experiment run does not exist or is malformed.");
            const stored = value;
            if (stored.leaseToken !== input.token || stored.leaseExpiresAt <= timestamp ||
                stored.lastObservedAt === undefined) {
                throw new Error("Run lease expired or was lost; stale worker cannot persist state.");
            }
            assertNondecreasingLeaseTime(timestamp, stored.lastObservedAt);
            if (stored.requestHash !== requestHash) {
                throw new Error("Experiment run request fingerprint changed during execution.");
            }
            validateTransition(stored.run, run);
            const artifactChecks = run.artifacts.map(async artifact => {
                const snapshotValue = await requestResult(snapshots.get(artifact.artifactId));
                const verified = artifactSnapshotValues.get(artifact.artifactId);
                if (!snapshotValue || !verified ||
                    JSON.stringify(snapshotValue) !== JSON.stringify(verified) ||
                    snapshotValue.snapshotId !== artifact.artifactId ||
                    snapshotValue.runId !== run.runId || snapshotValue.contentHash !== artifact.contentHash) {
                    throw new Error(`Artifact snapshot "${artifact.artifactId}" changed or does not match its run reference.`);
                }
            });
            await Promise.all(artifactChecks);
            const terminal = isTerminalRun(run);
            if (terminalSnapshotValues) {
                const currentRunSnapshots = await requestResult(
                    snapshots.index("byRunId").getAll(run.runId)
                ) as unknown[];
                const expectedById = new Map(
                    terminalSnapshotValues.map(value => [(value as ExperimentSnapshot).snapshotId, value] as const)
                );
                if (currentRunSnapshots.length !== terminalSnapshotValues.length ||
                    currentRunSnapshots.some(value => {
                        const snapshotId = (value as ExperimentSnapshot).snapshotId;
                        const expected = expectedById.get(snapshotId);
                        return expected === undefined ||
                            stableSerialize(value) !== stableSerialize(expected);
                    })) {
                    throw new Error("Terminal run history snapshots changed during artifact verification.");
                }
            }
            runs.put({
                ...stored,
                run,
                leaseToken: terminal ? null : input.token,
                leaseExpiresAt: terminal ? 0 : timestamp + input.leaseMilliseconds,
                lastObservedAt: timestamp
            } satisfies StoredRun);
            await done;
        } catch (error) {
            try { transaction.abort(); } catch { /* transaction may already be inactive */ }
            await done.catch(() => undefined);
            throw error;
        }
    }

    async renew(input: {
        readonly runId: string;
        readonly token: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
    }): Promise<void> {
        const timestamp = parseCanonicalLeaseTimestamp(input.now);
        if (!Number.isFinite(timestamp) || !Number.isSafeInteger(input.leaseMilliseconds) ||
            input.leaseMilliseconds <= 0) {
            throw new Error("Lease renewal requires a valid timestamp and positive lease.");
        }
        const database = await this.open();
        const transaction = database.transaction(RUNS_STORE, "readwrite");
        const done = transactionDone(transaction);
        const store = transaction.objectStore(RUNS_STORE);
        const value = await requestResult(store.get(input.runId));
        if (!isStoredRun(value) || value.leaseToken !== input.token || value.leaseExpiresAt <= timestamp ||
            value.lastObservedAt === undefined) {
            transaction.abort();
            await done.catch(() => undefined);
            throw new Error("Run lease expired or was lost; stale worker cannot continue.");
        }
        try {
            assertNondecreasingLeaseTime(timestamp, value.lastObservedAt);
        } catch (error) {
            transaction.abort();
            await done.catch(() => undefined);
            throw error;
        }
        store.put({ ...value, leaseExpiresAt: timestamp + input.leaseMilliseconds, lastObservedAt: timestamp });
        await done;
    }

    async getRun(runId: string): Promise<ExperimentRunRecord | undefined> {
        const database = await this.open();
        const transaction = database.transaction(RUNS_STORE, "readonly");
        const done = transactionDone(transaction);
        const value = await requestResult(transaction.objectStore(RUNS_STORE).get(runId));
        await done;
        if (value === undefined) return undefined;
        if (!isStoredRun(value)) throw new Error("Malformed durable experiment run record.");
        const run = validateExperimentRunRecord(value.run);
        const expectedRequestHash = await hashExperimentSnapshotPayload(requestIdentity(run));
        if (expectedRequestHash !== value.requestHash.toLowerCase()) {
            throw new Error("Persisted experiment run request fingerprint mismatch.");
        }
        if (isTerminalRun(run)) {
            const snapshots = await this.listByRun(run.runId);
            await verifyTerminalRunArtifactSnapshotBijection(run, snapshots);
        }
        return run;
    }

    async listRuns(options: { readonly limit?: number; readonly offset?: number } = {}): Promise<readonly ExperimentRunRecord[]> {
        const limit = options.limit ?? 50;
        const offset = options.offset ?? 0;
        if (!Number.isSafeInteger(limit) || limit < 1 || limit > 500 ||
            !Number.isSafeInteger(offset) || offset < 0) {
            throw new Error("Run history pagination requires limit 1..500 and a non-negative offset.");
        }
        const database = await this.open();
        const transaction = database.transaction(RUNS_STORE, "readonly");
        const done = transactionDone(transaction);
        const page: unknown[] = [];
        await new Promise<void>((resolve, reject) => {
            const request = transaction.objectStore(RUNS_STORE)
                .index("byCreatedAtAndRunId").openCursor(null, "prev");
            let skipped = 0;
            request.onerror = () => reject(request.error ?? new Error("Unable to read run history page."));
            request.onsuccess = () => {
                const cursor = request.result;
                if (!cursor || page.length >= limit) {
                    resolve();
                    return;
                }
                if (skipped < offset) skipped += 1;
                else page.push(cursor.value);
                cursor.continue();
            };
        });
        await done;
        // The compound index orders records newest-first. Only the requested
        // page is fingerprint-verified, not every historical run.
        const runs = await Promise.all(page.map(async value => {
            if (!isStoredRun(value)) throw new Error("Malformed durable experiment run record.");
            const run = validateExperimentRunRecord(value.run);
            const expectedRequestHash = await hashExperimentSnapshotPayload(requestIdentity(run));
            if (expectedRequestHash !== value.requestHash.toLowerCase()) {
                throw new Error("Persisted experiment run request fingerprint mismatch.");
            }
            if (isTerminalRun(run)) {
                const snapshots = await this.listByRun(run.runId);
                await verifyTerminalRunArtifactSnapshotBijection(run, snapshots);
            }
            return run;
        }));
        return Object.freeze(runs);
    }

    /**
     * Read a bounded newest-first history page using the compound index key.
     * Unlike offset pagination, later pages remain anchored after the last
     * returned (createdAt, runId) pair when newer runs are inserted.
     */
    async listRunsPage(options: {
        readonly limit?: number;
        readonly after?: ExperimentRunHistoryCursor;
    } = {}): Promise<ExperimentRunHistoryPage> {
        const limit = options.limit ?? 50;
        const after = options.after;
        if (!Number.isSafeInteger(limit) || limit < 1 || limit > 500) {
            throw new Error("Run history cursor pagination requires limit 1..500.");
        }
        if (after !== undefined &&
            (!after || typeof after.createdAt !== "string" ||
                !Number.isFinite(Date.parse(after.createdAt)) ||
                new Date(Date.parse(after.createdAt)).toISOString() !== after.createdAt ||
                typeof after.runId !== "string" || !after.runId.trim())) {
            throw new Error("Run history cursor requires a canonical createdAt timestamp and non-empty runId.");
        }

        const database = await this.open();
        const transaction = database.transaction(RUNS_STORE, "readonly");
        const done = transactionDone(transaction);
        const page: unknown[] = [];
        const range = after
            ? IDBKeyRange.upperBound([after.createdAt, after.runId], true)
            : null;
        await new Promise<void>((resolve, reject) => {
            const request = transaction.objectStore(RUNS_STORE)
                .index("byCreatedAtAndRunId").openCursor(range, "prev");
            request.onerror = () => reject(request.error ?? new Error("Unable to read run history cursor page."));
            request.onsuccess = () => {
                const cursor = request.result;
                if (!cursor || page.length >= limit + 1) {
                    resolve();
                    return;
                }
                page.push(cursor.value);
                cursor.continue();
            };
        });
        await done;

        const hasMore = page.length > limit;
        const selected = page.slice(0, limit);
        // As with offset reads, fingerprint and terminal snapshot integrity
        // are verified for every returned record before exposing the page.
        const runs = await Promise.all(selected.map(async value => {
            if (!isStoredRun(value)) throw new Error("Malformed durable experiment run record.");
            const run = validateExperimentRunRecord(value.run);
            const expectedRequestHash = await hashExperimentSnapshotPayload(requestIdentity(run));
            if (expectedRequestHash !== value.requestHash.toLowerCase()) {
                throw new Error("Persisted experiment run request fingerprint mismatch.");
            }
            if (isTerminalRun(run)) {
                const snapshots = await this.listByRun(run.runId);
                await verifyTerminalRunArtifactSnapshotBijection(run, snapshots);
            }
            return run;
        }));
        const last = runs[runs.length - 1];
        const nextCursor = hasMore && last
            ? Object.freeze({ createdAt: last.createdAt, runId: last.runId })
            : null;
        return Object.freeze({
            runs: Object.freeze(runs),
            nextCursor
        });
    }

    async append(snapshot: ExperimentSnapshot, fence?: ExperimentSnapshotWriteFence): Promise<void> {
        const verified = await verifySnapshot(snapshot);
        const timestamp = fence ? parseCanonicalLeaseTimestamp(fence.now) : Number.NaN;
        if (!fence || fence.runId !== verified.runId || !fence.leaseToken.trim() ||
            !Number.isFinite(timestamp)) {
            throw new Error("Durable snapshot append requires a matching run ID and lease fence.");
        }

        const database = await this.open();
        // Duplicate append verification must happen before the write transaction:
        // hashing can await WebCrypto and allow IndexedDB to auto-commit.
        const preflight = database.transaction(SNAPSHOTS_STORE, "readonly");
        const preflightDone = transactionDone(preflight);
        const preflightValue = await requestResult(preflight.objectStore(SNAPSHOTS_STORE).get(verified.snapshotId));
        await preflightDone;
        const preflightExisting = preflightValue === undefined ? undefined : await verifySnapshot(preflightValue);
        if (preflightExisting && (preflightExisting.runId !== verified.runId ||
            preflightExisting.contentHash !== verified.contentHash)) {
            throw new Error("Snapshot identity is already bound to different immutable content.");
        }

        const transaction = database.transaction([RUNS_STORE, SNAPSHOTS_STORE], "readwrite");
        const done = transactionDone(transaction);
        const runs = transaction.objectStore(RUNS_STORE);
        const snapshots = transaction.objectStore(SNAPSHOTS_STORE);
        try {
            // The run lease and immutable snapshot are checked in one read/write
            // transaction, so a takeover cannot race a stale worker's append.
            const runValue = await requestResult(runs.get(verified.runId));
            if (!isStoredRun(runValue) || runValue.run.status !== "running" ||
                runValue.leaseToken !== fence.leaseToken || runValue.leaseExpiresAt <= timestamp ||
                runValue.lastObservedAt === undefined) {
                throw new Error("Run lease expired or was lost; stale worker cannot persist a snapshot.");
            }

            assertNondecreasingLeaseTime(timestamp, runValue.lastObservedAt);
            const existingValue = await requestResult(snapshots.get(verified.snapshotId));
            if (existingValue !== undefined) {
                if (!preflightExisting ||
                    stableSerialize(existingValue) !== stableSerialize(preflightExisting)) {
                    throw new Error("Existing snapshot changed during idempotent append verification.");
                }
                runs.put({ ...runValue, lastObservedAt: timestamp });
                await done;
                return;
            }
            if (preflightExisting) {
                throw new Error("Existing snapshot disappeared during append verification.");
            }

            snapshots.add(verified);
            runs.put({ ...runValue, lastObservedAt: timestamp });
            // Both writes are pending in the same transaction. A synchronous
            // failure here must abort both, never leave a snapshot without its
            // corresponding committed lease watermark.
            this.beforeAppendCommit?.();
            await done;
        } catch (error) {
            try { transaction.abort(); } catch { /* transaction may already be inactive */ }
            await done.catch(() => undefined);
            throw error;
        }
    }

    async get(snapshotId: string): Promise<ExperimentSnapshot | undefined> {
        const database = await this.open();
        const transaction = database.transaction(SNAPSHOTS_STORE, "readonly");
        const done = transactionDone(transaction);
        const value = await requestResult(transaction.objectStore(SNAPSHOTS_STORE).get(snapshotId));
        await done;
        return value === undefined ? undefined : verifySnapshot(value);
    }

    async listByRun(runId: string): Promise<readonly ExperimentSnapshot[]> {
        const database = await this.open();
        const transaction = database.transaction(SNAPSHOTS_STORE, "readonly");
        const done = transactionDone(transaction);
        const values = await requestResult(
            transaction.objectStore(SNAPSHOTS_STORE).index("byRunId").getAll(runId)
        );
        await done;
        const result = await Promise.all((values as unknown[]).map(verifySnapshot));
        return Object.freeze(result);
    }

    close(): void {
        void this.databasePromise?.then(database => database.close());
        this.databasePromise = undefined;
    }
}


/** Run-store facade over the same IndexedDB database used by the snapshot store. */
export class IndexedDbExperimentRunStore implements ExperimentRunStore {
    private readonly persistence: IndexedDbExperimentPersistence;

    constructor(options: IndexedDbExperimentPersistenceOptions = {}) {
        this.persistence = new IndexedDbExperimentPersistence(options);
    }

    claim(input: Parameters<ExperimentRunStore["claim"]>[0]): Promise<ExperimentRunClaim> {
        return this.persistence.claim(input);
    }

    save(input: Parameters<ExperimentRunStore["save"]>[0]): Promise<void> {
        return this.persistence.save(input);
    }

    renew(input: Parameters<ExperimentRunStore["renew"]>[0]): Promise<void> {
        return this.persistence.renew(input);
    }

    get(runId: string): Promise<ExperimentRunRecord | undefined> {
        return this.persistence.getRun(runId);
    }

    close(): void {
        this.persistence.close();
    }
}
