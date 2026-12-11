import { createHash, generateKeyPairSync } from "node:crypto";
import {
  createLotteryEvidenceCaptureAuditCheckpoint,
  type LotteryEvidenceCaptureAuditCheckpointEntry,
} from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { describe, expect, it } from "vitest";
import {
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  createLotteryEvidenceCaptureRecoverySnapshot,
  parseLotteryEvidenceCaptureRecoverySnapshot,
  serializeLotteryEvidenceCaptureRecoverySnapshot,
  verifyLotteryEvidenceCaptureRecoverySnapshot,
  type LotteryEvidenceCaptureRecoverySnapshotPayload,
} from "./LotteryEvidenceCaptureRecoverySnapshot.js";

const createdAt = "2026-12-05T00:00:00.000Z";
const emptyPayload = (): LotteryEvidenceCaptureRecoverySnapshotPayload => ({
  schemaVersion: 1,
  createdAt,
  auditEvents: [],
  auditChain: [],
  checkpointOutbox: [],
  archiveEntries: [],
});

function createGenesisAnchor(
  auditEventSequence = 0,
  auditHeadHash = "0".repeat(64),
) {
  const keys = generateKeyPairSync("ed25519");
  const statement =
    createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: {
        schemaVersion: 1,
        domain: "mystic-lottery-independent-recovery-anchor-v1",
        anchorSequence: 1,
        previousAnchorDigest: null,
        auditEventSequence,
        auditHeadHash,
        archiveSequence: 0,
        archiveHeadCheckpointDigest: null,
        checkpointSequence: 0,
        checkpointDigest: null,
        issuedAt: createdAt,
        keyId: "synthetic-anchor",
        keyVersion: 1,
      },
      privateKey: keys.privateKey,
    });
  return {
    statement,
    anchorTrustedKeys: {
      async resolve(keyId: string, keyVersion: number) {
        return keyId === "synthetic-anchor" && keyVersion === 1
          ? { publicKey: keys.publicKey, status: "trusted" as const }
          : null;
      },
    },
    archiveTrustedKeys: {
      async resolve() {
        return null;
      },
    },
  };
}

async function createOneCheckpointSnapshot(detachCheckpointFromAudit = false) {
  const anchor = createGenesisAnchor();
  const archiveKeys = generateKeyPairSync("ed25519");
  const archiveTrustedKeys = {
    async resolve(keyId: string, keyVersion: number) {
      return keyId === "synthetic-archive" && keyVersion === 1
        ? { publicKey: archiveKeys.publicKey, status: "trusted" as const }
        : null;
    },
  };
  const eventJson = '{"idempotencyKey":"capture-semantic-1"}';
  const eventHash = createHash("sha256")
    .update(eventJson, "utf8")
    .digest("hex");
  const chainPayload = JSON.stringify({
    algorithmVersion: 1,
    domain: "mystic-lottery-evidence-audit-chain",
    eventHash,
    idempotencyKey: "capture-semantic-1",
    previousChainHash: "0".repeat(64),
    sequence: 1,
  });
  const chainHash = createHash("sha256")
    .update(chainPayload, "utf8")
    .digest("hex");
  const auditChain = [
    {
      sequence: 1,
      idempotencyKey: "capture-semantic-1",
      eventHash,
      previousChainHash: "0".repeat(64),
      chainHash,
      algorithmVersion: 1 as const,
    },
  ];
  const checkpointEntries: LotteryEvidenceCaptureAuditCheckpointEntry[] = [
    {
      sequence: 1,
      idempotency_key: "capture-semantic-1",
      event_hash: eventHash,
      previous_chain_hash: "0".repeat(64),
      chain_hash: detachCheckpointFromAudit ? "f".repeat(64) : chainHash,
      algorithm_version: 1,
    },
  ];
  const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    checkpointEntries,
    archiveKeys.privateKey,
    createdAt,
  );
  const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "synthetic-semantic-archive-1",
    keyId: "synthetic-archive",
    keyVersion: 1,
    archivedAt: createdAt,
    checkpoint,
  });
  const entry = createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
    archiveSequence: 1,
    previousCheckpointDigest: null,
    record,
    privateKey: archiveKeys.privateKey,
  });
  const entryJson =
    serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);
  const snapshot = createLotteryEvidenceCaptureRecoverySnapshot({
    ...emptyPayload(),
    auditEvents: [{ idempotencyKey: "capture-semantic-1", eventJson }],
    auditChain,
    checkpointOutbox: [
      {
        checkpointSequence: 1,
        checkpointJson: JSON.stringify(
          checkpoint,
          Object.keys(checkpoint).sort(),
        ),
        state: "archived_verified",
        archiveEntryJson: entryJson,
        archiveRecordId: record.archiveRecordId,
        createdAt,
      },
    ],
    archiveEntries: [entryJson],
  });
  return { snapshot, anchor, archiveTrustedKeys };
}

describe("LotteryEvidenceCaptureRecoverySnapshot", () => {
  it("creates and parses a canonical empty snapshot", () => {
    const snapshot =
      createLotteryEvidenceCaptureRecoverySnapshot(emptyPayload());
    const serialized =
      serializeLotteryEvidenceCaptureRecoverySnapshot(snapshot);
    expect(parseLotteryEvidenceCaptureRecoverySnapshot(serialized)).toEqual(
      snapshot,
    );
  });

  it("rejects payload bytes changed after the digest was created", () => {
    const snapshot =
      createLotteryEvidenceCaptureRecoverySnapshot(emptyPayload());
    const tampered = {
      ...snapshot,
      payload: { ...snapshot.payload, createdAt: "2026-12-05T00:01:00.000Z" },
    };
    expect(() =>
      serializeLotteryEvidenceCaptureRecoverySnapshot(tampered),
    ).toThrow(/digest mismatch/i);
  });

  it("rejects a non-canonical envelope", () => {
    const snapshot =
      createLotteryEvidenceCaptureRecoverySnapshot(emptyPayload());
    const serialized =
      serializeLotteryEvidenceCaptureRecoverySnapshot(snapshot);
    expect(() =>
      parseLotteryEvidenceCaptureRecoverySnapshot(" " + serialized),
    ).toThrow();
  });

  it("rejects audit event and chain count divergence", () => {
    const payload = emptyPayload();
    expect(() =>
      createLotteryEvidenceCaptureRecoverySnapshot({
        ...payload,
        auditEvents: [
          {
            idempotencyKey: "capture-1",
            eventJson: '{"idempotencyKey":"capture-1"}',
          },
        ],
      }),
    ).toThrow(/counts differ/i);
  });

  it("rejects malformed or out-of-order audit chain rows", () => {
    const payload = emptyPayload();
    expect(() =>
      createLotteryEvidenceCaptureRecoverySnapshot({
        ...payload,
        auditChain: [
          {
            sequence: 2,
            idempotencyKey: "capture-1",
            eventHash: "a".repeat(64),
            previousChainHash: "0".repeat(64),
            chainHash: "b".repeat(64),
            algorithmVersion: 1,
          },
        ],
      }),
    ).toThrow(/counts differ|malformed/i);
  });

  it("verifies an empty snapshot against a trusted signed genesis anchor", async () => {
    const anchor = createGenesisAnchor();
    const snapshot =
      createLotteryEvidenceCaptureRecoverySnapshot(emptyPayload());
    const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot,
      anchor: anchor.statement,
      anchorTrustedKeys: anchor.anchorTrustedKeys,
      archiveTrustedKeys: anchor.archiveTrustedKeys,
    });
    expect(result).toEqual({ valid: true, errors: [] });
  });

  it("verifies an exact audit event and hash-chain prefix against the signed anchor", async () => {
    const eventJson = '{"idempotencyKey":"capture-1"}';
    const eventHash = createHash("sha256")
      .update(eventJson, "utf8")
      .digest("hex");
    const chainPayload = JSON.stringify({
      algorithmVersion: 1,
      domain: "mystic-lottery-evidence-audit-chain",
      eventHash,
      idempotencyKey: "capture-1",
      previousChainHash: "0".repeat(64),
      sequence: 1,
    });
    const chainHash = createHash("sha256")
      .update(chainPayload, "utf8")
      .digest("hex");
    const payload = {
      ...emptyPayload(),
      auditEvents: [{ idempotencyKey: "capture-1", eventJson }],
      auditChain: [
        {
          sequence: 1,
          idempotencyKey: "capture-1",
          eventHash,
          previousChainHash: "0".repeat(64),
          chainHash,
          algorithmVersion: 1 as const,
        },
      ],
    };
    const anchor = createGenesisAnchor(1, chainHash);
    const snapshot = createLotteryEvidenceCaptureRecoverySnapshot(payload);
    const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot,
      anchor: anchor.statement,
      anchorTrustedKeys: anchor.anchorTrustedKeys,
      archiveTrustedKeys: anchor.archiveTrustedKeys,
    });
    expect(result).toEqual({ valid: true, errors: [] });
  });

  it("fails closed when the anchor signing key is unknown", async () => {
    const anchor = createGenesisAnchor();
    const snapshot =
      createLotteryEvidenceCaptureRecoverySnapshot(emptyPayload());
    const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot,
      anchor:
        anchor.statement as LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
      anchorTrustedKeys: {
        async resolve() {
          return null;
        },
      },
      archiveTrustedKeys: anchor.archiveTrustedKeys,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("anchor_signing_key_unknown");
  });

  it("fails closed when the snapshot audit prefix is behind the anchor", async () => {
    const anchor = createGenesisAnchor();
    const statement = Object.freeze({
      ...anchor.statement,
      auditEventSequence: 1,
      auditHeadHash: "f".repeat(64),
    });
    const snapshot =
      createLotteryEvidenceCaptureRecoverySnapshot(emptyPayload());
    const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot,
      anchor: statement,
      anchorTrustedKeys: anchor.anchorTrustedKeys,
      archiveTrustedKeys: anchor.archiveTrustedKeys,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "snapshot_audit_prefix_does_not_match_anchor",
    );
    expect(result.errors).toContain("anchor_signature_invalid");
  });
  it("rejects a validly signed archived checkpoint detached from the snapshot audit prefix", async () => {
    const fixture = await createOneCheckpointSnapshot(true);
    const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot: fixture.snapshot,
      anchor: fixture.anchor.statement,
      anchorTrustedKeys: fixture.anchor.anchorTrustedKeys,
      archiveTrustedKeys: fixture.archiveTrustedKeys,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "snapshot_checkpoint_audit_prefix_mismatch_1",
    );
  });

  it("rejects an archive record that has no corresponding outbox row", async () => {
    const fixture = await createOneCheckpointSnapshot();
    const orphaned = createLotteryEvidenceCaptureRecoverySnapshot({
      ...fixture.snapshot.payload,
      checkpointOutbox: [],
    });
    const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot: orphaned,
      anchor: fixture.anchor.statement,
      anchorTrustedKeys: fixture.anchor.anchorTrustedKeys,
      archiveTrustedKeys: fixture.archiveTrustedKeys,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("snapshot_archive_entry_missing_outbox_1");
  });

  it("accepts a verified prepared archive entry that is the next write after a crash", async () => {
    const fixture = await createOneCheckpointSnapshot();
    const preparedSnapshot = createLotteryEvidenceCaptureRecoverySnapshot({
      ...fixture.snapshot.payload,
      checkpointOutbox: fixture.snapshot.payload.checkpointOutbox.map(
        (row) => ({
          ...row,
          state: "prepared" as const,
        }),
      ),
      archiveEntries: [],
    });
    const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot: preparedSnapshot,
      anchor: fixture.anchor.statement,
      anchorTrustedKeys: fixture.anchor.anchorTrustedKeys,
      archiveTrustedKeys: fixture.archiveTrustedKeys,
    });
    expect(result).toEqual({ valid: true, errors: [] });
  });
});
