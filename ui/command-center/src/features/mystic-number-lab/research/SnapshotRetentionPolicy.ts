import {
    validateExperimentRunRecord,
    type ExperimentRunRecord
} from "./ExperimentRunContracts";
import {
    hashExperimentSnapshotPayload,
    type ExperimentSnapshot
} from "./ImmutableSnapshotStore";

/**
 * Initial policy is intentionally conservative: evidence is retained forever.
 * Releasing originals is a separate, explicit host-authorized operation.
 */
export const SNAPSHOT_RETENTION_POLICY_VERSION = "mnl-snapshot-retention-v1" as const;
export const SNAPSHOT_ARCHIVE_FORMAT = "mystic-number-lab-run-archive-v1" as const;

export interface SnapshotRetentionPolicy {
    readonly schemaVersion: 1;
    readonly policyVersion: typeof SNAPSHOT_RETENTION_POLICY_VERSION;
    readonly mode: "retain-forever";
    readonly automaticDeletion: false;
    readonly releaseRequiresVerifiedArchive: true;
    readonly releaseRequiresExplicitApproval: true;
}

export const DEFAULT_SNAPSHOT_RETENTION_POLICY: SnapshotRetentionPolicy = Object.freeze({
    schemaVersion: 1,
    policyVersion: SNAPSHOT_RETENTION_POLICY_VERSION,
    mode: "retain-forever",
    automaticDeletion: false,
    releaseRequiresVerifiedArchive: true,
    releaseRequiresExplicitApproval: true
});

export interface SnapshotArchive {
    readonly schemaVersion: 1;
    readonly format: typeof SNAPSHOT_ARCHIVE_FORMAT;
    readonly archiveId: string;
    readonly exportedAt: string;
    readonly run: ExperimentRunRecord;
    readonly snapshots: readonly ExperimentSnapshot[];
    readonly contentHash: string;
}

export interface SnapshotArchiveReleaseApproval {
    readonly approvalId: string;
    readonly approvedBy: string;
    readonly approvedAt: string;
    readonly runId: string;
    readonly archiveContentHash: string;
    readonly action: "release-original-after-verified-archive";
}

export interface VerifiedSnapshotArchiveRelease {
    readonly runId: string;
    readonly archiveId: string;
    readonly archiveContentHash: string;
    readonly approvalId: string;
    readonly approvedBy: string;
    readonly approvedAt: string;
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${field} is required.`);
    }
}

function requireCanonicalTimestamp(value: unknown, field: string): asserts value is string {
    requireNonBlank(value, field);
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
        throw new Error(`${field} must be a canonical ISO timestamp.`);
    }
}

function freezeDeep<T>(value: T): T {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        for (const child of Object.values(value as Record<string, unknown>)) freezeDeep(child);
        Object.freeze(value);
    }
    return value;
}

function canonicalArchiveBody(input: Omit<SnapshotArchive, "contentHash">): unknown {
    return {
        schemaVersion: input.schemaVersion,
        format: input.format,
        archiveId: input.archiveId,
        exportedAt: input.exportedAt,
        run: input.run,
        snapshots: input.snapshots
    };
}

async function verifySnapshot(snapshot: ExperimentSnapshot): Promise<ExperimentSnapshot> {
    if (!isRecord(snapshot)) throw new Error("Archive snapshot must be an object.");
    requireNonBlank(snapshot.snapshotId, "snapshot.snapshotId");
    requireNonBlank(snapshot.runId, "snapshot.runId");
    requireCanonicalTimestamp(snapshot.createdAt, "snapshot.createdAt");
    if (typeof snapshot.contentHash !== "string" || !SHA256_PATTERN.test(snapshot.contentHash)) {
        throw new Error("Archive snapshot contentHash must be a SHA-256 hash.");
    }
    const expected = await hashExperimentSnapshotPayload(snapshot.payload);
    if (expected !== snapshot.contentHash.toLowerCase()) {
        throw new Error("Archive snapshot payload hash does not match its contentHash.");
    }
    return snapshot;
}

async function verifyArchiveContents(
    run: ExperimentRunRecord,
    snapshots: readonly ExperimentSnapshot[]
): Promise<void> {
    const snapshotById = new Map<string, ExperimentSnapshot>();
    for (const snapshot of snapshots) {
        if (snapshot.runId !== run.runId) {
            throw new Error("Archive cannot mix snapshots from different runs.");
        }
        if (snapshotById.has(snapshot.snapshotId)) {
            throw new Error("Archive contains duplicate snapshot identities.");
        }
        snapshotById.set(snapshot.snapshotId, snapshot);
    }

    const artifactIds = new Set<string>();
    for (const artifact of run.artifacts) {
        if (artifactIds.has(artifact.artifactId)) {
            throw new Error("Run contains duplicate artifact references.");
        }
        artifactIds.add(artifact.artifactId);
        const snapshot = snapshotById.get(artifact.artifactId);
        if (!snapshot || snapshot.contentHash.toLowerCase() !== artifact.contentHash.toLowerCase()) {
            throw new Error("Archive artifact reference does not match its immutable snapshot.");
        }
    }

    const terminal = run.status === "completed" || run.status === "partial" || run.status === "failed";
    if (terminal && artifactIds.size !== snapshotById.size) {
        throw new Error("Terminal archive must preserve the exact artifact-to-snapshot bijection.");
    }
}

export function validateSnapshotRetentionPolicy(input: unknown): SnapshotRetentionPolicy {
    if (!isRecord(input) ||
        input.schemaVersion !== 1 ||
        input.policyVersion !== SNAPSHOT_RETENTION_POLICY_VERSION ||
        input.mode !== "retain-forever" ||
        input.automaticDeletion !== false ||
        input.releaseRequiresVerifiedArchive !== true ||
        input.releaseRequiresExplicitApproval !== true) {
        throw new Error("Unsupported or unsafe snapshot retention policy.");
    }
    return DEFAULT_SNAPSHOT_RETENTION_POLICY;
}

/**
 * Build a deterministic, self-verifying archive bundle. The caller is
 * responsible for storing/exporting the returned bundle to an independent
 * durable destination before requesting release of the original records.
 */
export async function createSnapshotArchive(input: {
    readonly archiveId: string;
    readonly exportedAt: string;
    readonly run: ExperimentRunRecord;
    readonly snapshots: readonly ExperimentSnapshot[];
}): Promise<SnapshotArchive> {
    requireNonBlank(input.archiveId, "archiveId");
    requireCanonicalTimestamp(input.exportedAt, "exportedAt");
    const run = validateExperimentRunRecord(input.run);
    const snapshots = await Promise.all(input.snapshots.map(verifySnapshot));
    const orderedSnapshots = [...snapshots].sort((left, right) =>
        left.createdAt.localeCompare(right.createdAt) ||
        left.snapshotId.localeCompare(right.snapshotId)
    );
    await verifyArchiveContents(run, orderedSnapshots);

    const body: Omit<SnapshotArchive, "contentHash"> = {
        schemaVersion: 1,
        format: SNAPSHOT_ARCHIVE_FORMAT,
        archiveId: input.archiveId,
        exportedAt: input.exportedAt,
        run,
        snapshots: orderedSnapshots
    };
    const contentHash = await hashExperimentSnapshotPayload(canonicalArchiveBody(body));
    return freezeDeep({ ...body, contentHash });
}

/** Revalidate every archived snapshot and the complete archive content hash. */
export async function verifySnapshotArchive(input: unknown): Promise<SnapshotArchive> {
    if (!isRecord(input) ||
        input.schemaVersion !== 1 ||
        input.format !== SNAPSHOT_ARCHIVE_FORMAT ||
        !Array.isArray(input.snapshots)) {
        throw new Error("Unsupported or malformed snapshot archive.");
    }
    requireNonBlank(input.archiveId, "archive.archiveId");
    requireCanonicalTimestamp(input.exportedAt, "archive.exportedAt");
    if (typeof input.contentHash !== "string" || !SHA256_PATTERN.test(input.contentHash)) {
        throw new Error("Archive contentHash must be a SHA-256 hash.");
    }

    const run = validateExperimentRunRecord(input.run);
    const snapshots = await Promise.all((input.snapshots as ExperimentSnapshot[]).map(verifySnapshot));
    const orderedSnapshots = [...snapshots].sort((left, right) =>
        left.createdAt.localeCompare(right.createdAt) ||
        left.snapshotId.localeCompare(right.snapshotId)
    );
    await verifyArchiveContents(run, orderedSnapshots);

    const body: Omit<SnapshotArchive, "contentHash"> = {
        schemaVersion: 1,
        format: SNAPSHOT_ARCHIVE_FORMAT,
        archiveId: input.archiveId,
        exportedAt: input.exportedAt,
        run,
        snapshots: orderedSnapshots
    };
    const expectedHash = await hashExperimentSnapshotPayload(canonicalArchiveBody(body));
    if (expectedHash !== input.contentHash.toLowerCase()) {
        throw new Error("Snapshot archive content hash verification failed.");
    }
    return freezeDeep({ ...body, contentHash: expectedHash });
}

/**
 * Validate the release gate only. This does not delete records and cannot
 * authenticate an approver; the owning application must authenticate and
 * persist the approval before invoking any destructive storage operation.
 */
export async function authorizeSnapshotArchiveRelease(input: {
    readonly policy: unknown;
    readonly archive: unknown;
    readonly approval: SnapshotArchiveReleaseApproval;
}): Promise<VerifiedSnapshotArchiveRelease> {
    const policy = validateSnapshotRetentionPolicy(input.policy);
    if (!policy.releaseRequiresVerifiedArchive || !policy.releaseRequiresExplicitApproval) {
        throw new Error("Snapshot release is not permitted by the active retention policy.");
    }
    const archive = await verifySnapshotArchive(input.archive);
    if (archive.run.status !== "completed" && archive.run.status !== "partial" && archive.run.status !== "failed") {
        throw new Error("Only terminal runs can be approved for original-evidence release.");
    }
    const approval = input.approval;
    requireNonBlank(approval?.approvalId, "approval.approvalId");
    requireNonBlank(approval?.approvedBy, "approval.approvedBy");
    requireCanonicalTimestamp(approval?.approvedAt, "approval.approvedAt");
    requireNonBlank(approval?.runId, "approval.runId");
    if (typeof approval.archiveContentHash !== "string" ||
        !SHA256_PATTERN.test(approval.archiveContentHash) ||
        approval.action !== "release-original-after-verified-archive" ||
        approval.runId !== archive.run.runId ||
        approval.archiveContentHash.toLowerCase() !== archive.contentHash.toLowerCase()) {
        throw new Error("Release approval does not match the verified archive and run.");
    }
    return Object.freeze({
        runId: archive.run.runId,
        archiveId: archive.archiveId,
        archiveContentHash: archive.contentHash,
        approvalId: approval.approvalId,
        approvedBy: approval.approvedBy,
        approvedAt: approval.approvedAt
    });
}
