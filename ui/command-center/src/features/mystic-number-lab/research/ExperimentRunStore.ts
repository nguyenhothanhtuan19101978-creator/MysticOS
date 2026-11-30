import {
    validateExperimentRunRecord,
    type ExperimentRunRecord
} from "./ExperimentRunContracts";
import { assertNondecreasingLeaseTime, parseCanonicalLeaseTimestamp } from "./LeaseClock";

export type ExperimentRunClaim =
    | { readonly kind: "acquired"; readonly token: string; readonly run: ExperimentRunRecord }
    | { readonly kind: "terminal"; readonly run: ExperimentRunRecord }
    | { readonly kind: "busy"; readonly run: ExperimentRunRecord }
    | { readonly kind: "conflict"; readonly run: ExperimentRunRecord };

export interface ExperimentRunStore {
    /**
     * Implementations must make claim atomic across workers/processes. The
     * request hash permanently binds a runId to one canonical request.
     */
    claim(input: {
        readonly run: ExperimentRunRecord;
        readonly requestHash: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
        readonly token: string;
    }): Promise<ExperimentRunClaim>;
    /** Fenced compare-and-set: stale lease tokens must never update a run. */
    save(input: {
        readonly run: ExperimentRunRecord;
        readonly token: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
    }): Promise<void>;
    renew(input: {
        readonly runId: string;
        readonly token: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
    }): Promise<void>;
    get(runId: string): Promise<ExperimentRunRecord | undefined>;
}

interface StoredRun {
    readonly requestHash: string;
    run: ExperimentRunRecord;
    leaseToken: string | null;
    leaseExpiresAt: number;
    lastObservedAt: number;
}

function validateRunTransition(previous: ExperimentRunRecord, next: ExperimentRunRecord): void {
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

/**
 * Process-local reference implementation for tests and single-process
 * development. Production deployments must provide a transactional,
 * cross-process implementation of ExperimentRunStore.
 */
export class InMemoryExperimentRunStore implements ExperimentRunStore {
    private readonly records = new Map<string, StoredRun>();

    async claim(input: {
        readonly run: ExperimentRunRecord;
        readonly requestHash: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
        readonly token: string;
    }): Promise<ExperimentRunClaim> {
        const run = validateExperimentRunRecord(input.run);
        const now = parseCanonicalLeaseTimestamp(input.now);
        if (!/^sha256:[a-f0-9]{64}$/i.test(input.requestHash) ||
            !Number.isFinite(now) || !Number.isSafeInteger(input.leaseMilliseconds) ||
            input.leaseMilliseconds <= 0 || !input.token.trim()) {
            throw new Error("Run claim requires a SHA-256 request hash, valid timestamp, positive lease and token.");
        }

        const existing = this.records.get(run.runId);
        if (!existing) {
            this.records.set(run.runId, {
                requestHash: input.requestHash.toLowerCase(),
                run,
                leaseToken: input.token,
                leaseExpiresAt: now + input.leaseMilliseconds,
                lastObservedAt: now
            });
            return { kind: "acquired", token: input.token, run };
        }
        if (existing.requestHash.toLowerCase() !== input.requestHash.toLowerCase()) {
            return { kind: "conflict", run: existing.run };
        }
        if (existing.run.status === "completed" || existing.run.status === "partial" ||
            existing.run.status === "failed") {
            return { kind: "terminal", run: existing.run };
        }
        assertNondecreasingLeaseTime(now, existing.lastObservedAt);
        if (existing.leaseToken && existing.leaseExpiresAt > now) {
            existing.lastObservedAt = now;
            return { kind: "busy", run: existing.run };
        }

        existing.leaseToken = input.token;
        existing.leaseExpiresAt = now + input.leaseMilliseconds;
        existing.lastObservedAt = now;
        return { kind: "acquired", token: input.token, run: existing.run };
    }

    async save(input: {
        readonly run: ExperimentRunRecord;
        readonly token: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
    }): Promise<void> {
        const run = validateExperimentRunRecord(input.run);
        const stored = this.records.get(run.runId);
        const now = parseCanonicalLeaseTimestamp(input.now);
        if (!stored || stored.leaseToken !== input.token ||
            stored.leaseExpiresAt <= now) {
            throw new Error("Run lease was lost or expired; stale worker cannot update this run.");
        }
        assertNondecreasingLeaseTime(now, stored.lastObservedAt);
        if (!Number.isSafeInteger(input.leaseMilliseconds) || input.leaseMilliseconds <= 0) {
            throw new Error("Run update requires a positive lease.");
        }
        validateRunTransition(stored.run, run);
        stored.run = run;
        if (run.status === "completed" || run.status === "partial" || run.status === "failed") {
            stored.leaseToken = null;
            stored.leaseExpiresAt = 0;
        } else {
            stored.leaseExpiresAt = now + input.leaseMilliseconds;
        }
        stored.lastObservedAt = now;
    }

    async renew(input: {
        readonly runId: string;
        readonly token: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
    }): Promise<void> {
        const stored = this.records.get(input.runId);
        const now = parseCanonicalLeaseTimestamp(input.now);
        if (!stored || stored.leaseToken !== input.token ||
            stored.leaseExpiresAt <= now ||
            !Number.isSafeInteger(input.leaseMilliseconds) || input.leaseMilliseconds <= 0) {
            throw new Error("Run lease expired or was lost; stale worker cannot continue.");
        }
        assertNondecreasingLeaseTime(now, stored.lastObservedAt);
        stored.leaseExpiresAt = now + input.leaseMilliseconds;
        stored.lastObservedAt = now;
    }

    async get(runId: string): Promise<ExperimentRunRecord | undefined> {
        const stored = this.records.get(runId);
        return stored ? validateExperimentRunRecord(stored.run) : undefined;
    }
}
