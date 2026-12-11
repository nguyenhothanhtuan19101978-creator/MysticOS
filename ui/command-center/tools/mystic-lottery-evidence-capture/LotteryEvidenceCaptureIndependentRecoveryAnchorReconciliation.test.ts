import { createHash, generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import {
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider,
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import { reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor } from "./LotteryEvidenceCaptureIndependentRecoveryAnchorReconciliation.js";

const GENESIS_HASH = "0".repeat(64);

async function fixture(options?: {
  anchorAuditSequence?: number;
  anchorAuditHeadHash?: string;
}) {
  const anchorPair = generateKeyPairSync("ed25519");
  const archivePair = generateKeyPairSync("ed25519");
  const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    [],
    archivePair.privateKey,
    "2026-12-05T00:00:00.000Z",
  );
  const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "synthetic-archive-record-1",
    keyId: "synthetic-archive-key",
    keyVersion: 1,
    archivedAt: "2026-12-05T00:00:01.000Z",
    checkpoint,
  });
  const entry = createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
    archiveSequence: 1,
    previousCheckpointDigest: null,
    record,
    privateKey: archivePair.privateKey,
  });
  const entryBytes =
    serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);
  const anchorStatement =
    createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      privateKey: anchorPair.privateKey,
      statement: {
        schemaVersion: 1,
        domain: "mystic-lottery-independent-recovery-anchor-v1",
        anchorSequence: 1,
        previousAnchorDigest: null,
        auditEventSequence: options?.anchorAuditSequence ?? 0,
        auditHeadHash: options?.anchorAuditHeadHash ?? GENESIS_HASH,
        archiveSequence: 1,
        archiveHeadCheckpointDigest: record.checkpointDigest,
        checkpointSequence: checkpoint.sequence,
        checkpointDigest: record.checkpointDigest,
        issuedAt: "2026-12-05T00:00:02.000Z",
        keyId: "synthetic-independent-anchor-key",
        keyVersion: 1,
      },
    });
  const anchorBytes =
    serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
      anchorStatement,
    );
  const anchorProvider =
    new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
  await anchorProvider.compareAndAppend({
    expectedPreviousSequence: 0,
    expectedPreviousDigest: null,
    canonicalStatement: anchorBytes,
  });
  const archiveReader = {
    ids: ["synthetic-archive-record-1"],
    values: new Map([["synthetic-archive-record-1", entryBytes]]),
    async list() {
      return [...this.ids];
    },
    async get(id: string) {
      return this.values.get(id) ?? null;
    },
  };
  const outboxBatch = {
    checkpointSequence: checkpoint.sequence,
    state: "archived_verified" as const,
    archiveEntryJson: entryBytes,
    archiveRecordId: "synthetic-archive-record-1",
  };
  const audit = {
    async verifyChain() {
      return {
        valid: true,
        verifiedEventCount: 0,
        headSequence: 0,
        headHash: GENESIS_HASH,
        errors: [],
      };
    },
    async getChainHashAtSequence(sequence: number) {
      return sequence === 0 ? GENESIS_HASH : null;
    },
  };
  const archiveTrustedKeys = {
    async resolve(keyId: string, keyVersion: number) {
      return keyId === "synthetic-archive-key" && keyVersion === 1
        ? { publicKey: archivePair.publicKey, status: "trusted" as const }
        : null;
    },
  };
  const anchorTrustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver =
    {
      async resolve(keyId: string, keyVersion: number) {
        return keyId === "synthetic-independent-anchor-key" && keyVersion === 1
          ? { publicKey: anchorPair.publicKey, status: "trusted" as const }
          : null;
      },
    };
  const outbox = {
    batches: [outboxBatch],
    async listPendingCheckpointBatches() {
      return [...this.batches];
    },
  };
  return {
    anchorProvider,
    archiveReader,
    audit,
    archiveTrustedKeys,
    anchorTrustedKeys,
    outbox,
    anchorPublicKey: anchorPair.publicKey,
  };
}

describe("reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor", () => {
  it("accepts a fully verified local state matching the signed anchor", async () => {
    const state = await fixture();
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({
      status: "anchored",
      anchorSequence: 1,
      localAuditSequence: 0,
      localArchiveSequence: 1,
      errors: [],
    });
  });

  it("detects archive-only rollback while the outbox remains current", async () => {
    const state = await fixture();
    state.archiveReader.ids = [];
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({ status: "rollback_detected" });
  });

  it("detects outbox-only rollback while the archive remains current", async () => {
    const state = await fixture();
    state.outbox.batches = [];
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({ status: "rollback_detected" });
  });

  it("detects simultaneous archive and outbox rollback to an older valid empty snapshot", async () => {
    const state = await fixture();
    state.archiveReader.ids = [];
    state.outbox.batches = [];
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({
      status: "rollback_detected",
      anchorSequence: 1,
      localArchiveSequence: 0,
    });
  });

  it("detects audit-only rollback while archive and outbox remain current", async () => {
    const state = await fixture({
      anchorAuditSequence: 1,
      anchorAuditHeadHash: "1".repeat(64),
    });
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({
      status: "rollback_detected",
      errors: ["local_audit_head_behind_or_diverged_from_anchor"],
    });
  });

  it("detects simultaneous audit, archive and outbox rollback to an older valid snapshot", async () => {
    const state = await fixture({
      anchorAuditSequence: 1,
      anchorAuditHeadHash: "1".repeat(64),
    });
    state.archiveReader.ids = [];
    state.outbox.batches = [];
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({
      status: "rollback_detected",
      anchorSequence: 1,
      localAuditSequence: 0,
      localArchiveSequence: 0,
      errors: expect.arrayContaining([
        "local_audit_head_behind_or_diverged_from_anchor",
        "local_archive_head_behind_or_diverged_from_anchor",
        "local_checkpoint_outbox_behind_or_diverged_from_anchor",
      ]),
    });
  });

  it("fails closed when provider head metadata does not match the canonical statement", async () => {
    const state = await fixture();
    const readLatest = state.anchorProvider.readLatest.bind(
      state.anchorProvider,
    );
    state.anchorProvider.readLatest = async () => {
      const head = await readLatest();
      return head ? { ...head, anchorDigest: "f".repeat(64) } : null;
    };
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({
      status: "anchor_invalid",
      errors: ["independent_anchor_head_metadata_mismatch"],
    });
  });

  it("fails closed when provider returns a correctly addressed but invalid anchor signature", async () => {
    const state = await fixture();
    const readLatest = state.anchorProvider.readLatest.bind(
      state.anchorProvider,
    );
    state.anchorProvider.readLatest = async () => {
      const head = await readLatest();
      if (!head) return null;
      const parsed = JSON.parse(head.canonicalStatement) as Record<
        string,
        unknown
      >;
      const signature = String(parsed.signature);
      parsed.signature =
        (signature[0] === "A" ? "B" : "A") + signature.slice(1);
      const canonicalStatement = JSON.stringify(parsed);
      const anchorDigest = createHash("sha256")
        .update(canonicalStatement, "utf8")
        .digest("hex");
      return { ...head, canonicalStatement, anchorDigest };
    };
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({
      status: "anchor_invalid",
      errors: ["anchor_signature_invalid"],
    });
  });

  it("fails closed when the anchor signing key is revoked by verification policy", async () => {
    const state = await fixture();
    state.anchorTrustedKeys.resolve = async () => ({
      publicKey: state.anchorPublicKey,
      status: "revoked" as const,
    });
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({
      status: "anchor_invalid",
      errors: ["anchor_signing_key_revoked"],
    });
  });

  it("fails closed when the independent anchor is unavailable", async () => {
    const state = await fixture();
    state.anchorProvider.readLatest = async () => null;
    await expect(
      reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(state),
    ).resolves.toMatchObject({ status: "anchor_unavailable" });
  });
});
