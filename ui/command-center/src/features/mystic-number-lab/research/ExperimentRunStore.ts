import {
    validateExperimentRunRecord,
    type ExperimentRunRecord
} from "./ExperimentRunContracts";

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
        const now = Date.parse(input.now);
        if (!/^sha256:[a-f0-9]{64}$/i.test(input.requestHash) ||
            !Number.isFinite(now) || !Number.isSafeInteger(input.leaseMilliseconds) ||
            input.leaseMilliseconds <= 0 || !input.token.trim()) {
            throw new Error("Run claim requires a SHA-256 request hash, valid timestamp, positive lease and token.");
        }

        const existing = this.records.get(run.runId);
        if (!existing) {
            this.records.set(run.runId, {
                requestHash: input.requestHash,
                run,
                leaseToken: input.token,
                leaseExpiresAt: now + input.leaseMilliseconds
            });
            return { kind: "acquired", token: input.token, run };
        }
        if (existing.requestHash !== input.requestHash) {
            return { kind: "conflict", run: existing.run };
        }
        if (existing.run.status === "completed" || existing.run.status === "partial" ||
            existing.run.status === "failed") {
            return { kind: "terminal", run: existing.run };
        }
        if (existing.leaseToken && existing.leaseExpiresAt > now) {
            return { kind: "busy", run: existing.run };
        }

        existing.leaseToken = input.token;
        existing.leaseExpiresAt = now + input.leaseMilliseconds;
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
        const now = Date.parse(input.now);
        if (!stored || stored.leaseToken !== input.token) {
            throw new Error("Run lease was lost; stale worker cannot update this run.");
        }
        if (!Number.isFinite(now) || !Number.isSafeInteger(input.leaseMilliseconds) ||
            input.leaseMilliseconds <= 0) {
            throw new Error("Run update requires a valid timestamp and positive lease.");
        }
        stored.run = run;
        if (run.status === "completed" || run.status === "partial" || run.status === "failed") {
            stored.leaseToken = null;
            stored.leaseExpiresAt = 0;
        } else {
            stored.leaseExpiresAt = now + input.leaseMilliseconds;
        }
    }

    async renew(input: {
        readonly runId: string;
        readonly token: string;
        readonly now: string;
        readonly leaseMilliseconds: number;
    }): Promise<void> {
        const stored = this.records.get(input.runId);
        const now = Date.parse(input.now);
        if (!stored || stored.leaseToken !== input.token ||
            !Number.isFinite(now) || stored.leaseExpiresAt <= now ||
            !Number.isSafeInteger(input.leaseMilliseconds) || input.leaseMilliseconds <= 0) {
            throw new Error("Run lease expired or was lost; stale worker cannot continue.");
        }
        stored.leaseExpiresAt = now + input.leaseMilliseconds;
    }

    async get(runId: string): Promise<ExperimentRunRecord | undefined> {
        const stored = this.records.get(runId);
        return stored ? validateExperimentRunRecord(stored.run) : undefined;
    }
}
