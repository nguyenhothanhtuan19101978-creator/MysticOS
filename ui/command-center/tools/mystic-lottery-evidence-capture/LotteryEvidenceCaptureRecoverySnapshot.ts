import { createHash } from "node:crypto";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import {
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  createLotteryEvidenceCaptureAuditMerkleRoot,
  verifyLotteryEvidenceCaptureAuditCheckpointSignature,
  type LotteryEvidenceCaptureAuditCheckpoint,
} from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import type {
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
  LotteryEvidenceCaptureAuditCheckpointArchiveReader,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";

const ZERO_HASH = "0".repeat(64);
const HASH_PATTERN = /^[a-f0-9]{64}$/;

export interface LotteryEvidenceCaptureRecoverySnapshotAuditEvent {
  readonly idempotencyKey: string;
  /** Exact canonical event JSON stored in the audit database. */
  readonly eventJson: string;
}

export interface LotteryEvidenceCaptureRecoverySnapshotAuditChainRow {
  readonly sequence: number;
  readonly idempotencyKey: string;
  readonly eventHash: string;
  readonly previousChainHash: string;
  readonly chainHash: string;
  readonly algorithmVersion: 1;
}

export interface LotteryEvidenceCaptureRecoverySnapshotOutboxRow {
  readonly checkpointSequence: number;
  /** Exact canonical checkpoint JSON stored in the outbox. */
  readonly checkpointJson: string;
  readonly state: "pending" | "prepared" | "archived_verified";
  /** Exact canonical archive-chain entry bytes; null until prepared. */
  readonly archiveEntryJson: string | null;
  readonly archiveRecordId: string | null;
  readonly createdAt: string;
}

export interface LotteryEvidenceCaptureRecoverySnapshotPayload {
  readonly schemaVersion: 1;
  readonly createdAt: string;
  readonly auditEvents: readonly LotteryEvidenceCaptureRecoverySnapshotAuditEvent[];
  readonly auditChain: readonly LotteryEvidenceCaptureRecoverySnapshotAuditChainRow[];
  readonly checkpointOutbox: readonly LotteryEvidenceCaptureRecoverySnapshotOutboxRow[];
  /** Exact canonical UTF-8 JSON strings in archive sequence order. */
  readonly archiveEntries: readonly string[];
}

export interface LotteryEvidenceCaptureRecoverySnapshot {
  readonly payload: LotteryEvidenceCaptureRecoverySnapshotPayload;
  readonly payloadDigest: string;
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Recovery snapshot contains a non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    return "{" + entries.map(([key, item]) => JSON.stringify(key) + ":" + canonicalJson(item)).join(",") + "}";
  }
  throw new Error("Recovery snapshot contains a non-JSON value");
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function exactKeys(value: unknown, keys: readonly string[]): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const actual = Object.keys(value as Record<string, unknown>).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

function calculateAuditChainHash(row: LotteryEvidenceCaptureRecoverySnapshotAuditChainRow): string {
  return sha256(canonicalJson({
    domain: "mystic-lottery-evidence-audit-chain",
    algorithmVersion: row.algorithmVersion,
    sequence: row.sequence,
    idempotencyKey: row.idempotencyKey,
    eventHash: row.eventHash,
    previousChainHash: row.previousChainHash,
  }));
}

function validatePayloadShape(payload: LotteryEvidenceCaptureRecoverySnapshotPayload): void {
  if (!exactKeys(payload, [
    "schemaVersion", "createdAt", "auditEvents", "auditChain", "checkpointOutbox", "archiveEntries",
  ]) || payload.schemaVersion !== 1 ||
      typeof payload.createdAt !== "string" ||
      !Number.isFinite(Date.parse(payload.createdAt)) ||
      new Date(payload.createdAt).toISOString() !== payload.createdAt ||
      !Array.isArray(payload.auditEvents) ||
      !Array.isArray(payload.auditChain) ||
      !Array.isArray(payload.checkpointOutbox) ||
      !Array.isArray(payload.archiveEntries)) {
    throw new Error("Recovery snapshot payload is malformed or unsupported");
  }
  const eventIds = new Set<string>();
  for (const event of payload.auditEvents) {
    if (!exactKeys(event, ["idempotencyKey", "eventJson"]) ||
        typeof event.idempotencyKey !== "string" || !event.idempotencyKey.trim() ||
        typeof event.eventJson !== "string" || eventIds.has(event.idempotencyKey)) {
      throw new Error("Recovery snapshot audit event is malformed or duplicated");
    }
    let parsed: unknown;
    try { parsed = JSON.parse(event.eventJson); } catch { throw new Error("Recovery snapshot audit event JSON is invalid"); }
    if (canonicalJson(parsed) !== event.eventJson ||
        !parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
        (parsed as Record<string, unknown>).idempotencyKey !== event.idempotencyKey) {
      throw new Error("Recovery snapshot audit event bytes are not canonical or do not match their identity");
    }
    eventIds.add(event.idempotencyKey);
  }
  if (payload.auditEvents.length !== payload.auditChain.length) {
    throw new Error("Recovery snapshot audit event and chain row counts differ");
  }
  let previous = ZERO_HASH;
  const chainIds = new Set<string>();
  for (let index = 0; index < payload.auditChain.length; index += 1) {
    const row = payload.auditChain[index];
    if (!exactKeys(row, [
      "sequence", "idempotencyKey", "eventHash", "previousChainHash", "chainHash", "algorithmVersion",
    ]) ||
        row.sequence !== index + 1 || row.algorithmVersion !== 1 ||
        !eventIds.has(row.idempotencyKey) || chainIds.has(row.idempotencyKey) ||
        !HASH_PATTERN.test(row.eventHash) || !HASH_PATTERN.test(row.previousChainHash) ||
        !HASH_PATTERN.test(row.chainHash) || row.previousChainHash !== previous) {
      throw new Error("Recovery snapshot audit chain is malformed, discontinuous, or duplicated");
    }
    const event = payload.auditEvents.find(item => item.idempotencyKey === row.idempotencyKey)!;
    if (sha256(event.eventJson) !== row.eventHash || calculateAuditChainHash(row) !== row.chainHash) {
      throw new Error("Recovery snapshot audit chain digest mismatch at sequence " + row.sequence);
    }
    previous = row.chainHash;
    chainIds.add(row.idempotencyKey);
  }

  const outboxSequences = new Set<number>();
  const outboxArchiveRecordIds = new Set<string>();
  let previousOutboxSequence = 0;
  for (const row of payload.checkpointOutbox) {
    if (!exactKeys(row, [
      "checkpointSequence", "checkpointJson", "state", "archiveEntryJson", "archiveRecordId", "createdAt",
    ]) ||
        !Number.isSafeInteger(row.checkpointSequence) || row.checkpointSequence <= previousOutboxSequence ||
        outboxSequences.has(row.checkpointSequence) ||
        typeof row.checkpointJson !== "string" ||
        !["pending", "prepared", "archived_verified"].includes(row.state) ||
        typeof row.createdAt !== "string" || !Number.isFinite(Date.parse(row.createdAt)) ||
        new Date(row.createdAt).toISOString() !== row.createdAt ||
        !((row.archiveEntryJson === null && row.archiveRecordId === null) ||
          (typeof row.archiveEntryJson === "string" && typeof row.archiveRecordId === "string"))) {
      throw new Error("Recovery snapshot checkpoint outbox is malformed or out of order");
    }
    let checkpoint: unknown;
    try { checkpoint = JSON.parse(row.checkpointJson); } catch { throw new Error("Recovery snapshot outbox checkpoint JSON is invalid"); }
    if (canonicalJson(checkpoint) !== row.checkpointJson ||
        !exactKeys(checkpoint, [
          "schemaVersion", "algorithm", "sequence", "rootHash", "headChainHash", "issuedAt", "signature",
        ]) ||
        (checkpoint as Record<string, unknown>).schemaVersion !== 1 ||
        (checkpoint as Record<string, unknown>).algorithm !== "sha256-merkle-ed25519-v1" ||
        (checkpoint as Record<string, unknown>).sequence !== row.checkpointSequence ||
        !Number.isSafeInteger((checkpoint as Record<string, unknown>).sequence) ||
        (checkpoint as Record<string, unknown>).sequence as number > payload.auditChain.length ||
        typeof (checkpoint as Record<string, unknown>).rootHash !== "string" ||
        !HASH_PATTERN.test((checkpoint as Record<string, unknown>).rootHash as string) ||
        typeof (checkpoint as Record<string, unknown>).headChainHash !== "string" ||
        !HASH_PATTERN.test((checkpoint as Record<string, unknown>).headChainHash as string) ||
        typeof (checkpoint as Record<string, unknown>).issuedAt !== "string" ||
        !Number.isFinite(Date.parse((checkpoint as Record<string, unknown>).issuedAt as string)) ||
        typeof (checkpoint as Record<string, unknown>).signature !== "string" ||
        (checkpoint as Record<string, unknown>).signature === "" ||
        Buffer.from((checkpoint as Record<string, unknown>).signature as string, "base64").toString("base64") !==
          (checkpoint as Record<string, unknown>).signature) {
      throw new Error("Recovery snapshot outbox checkpoint identity, schema, or canonical bytes mismatch");
    }
    if ((row.state === "pending") !== (row.archiveEntryJson === null) ||
        (row.state === "pending") !== (row.archiveRecordId === null)) {
      throw new Error("Recovery snapshot outbox state does not match its prepared archive fields");
    }
    if (row.archiveEntryJson !== null) {
      const entry = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(row.archiveEntryJson);
      if (entry.record.archiveRecordId !== row.archiveRecordId ||
          entry.record.checkpoint.sequence !== row.checkpointSequence ||
          outboxArchiveRecordIds.has(entry.record.archiveRecordId)) {
        throw new Error("Recovery snapshot outbox archive entry identity is mismatched or duplicated");
      }
      outboxArchiveRecordIds.add(entry.record.archiveRecordId);
    }
    outboxSequences.add(row.checkpointSequence);
    previousOutboxSequence = row.checkpointSequence;
  }
  for (const entryJson of payload.archiveEntries) {
    parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entryJson);
  }
}

/** Create a canonical, content-addressed snapshot envelope from exact persisted bytes. */
export function createLotteryEvidenceCaptureRecoverySnapshot(
  payload: LotteryEvidenceCaptureRecoverySnapshotPayload,
): LotteryEvidenceCaptureRecoverySnapshot {
  validatePayloadShape(payload);
  const frozenPayload = Object.freeze({
    ...payload,
    auditEvents: Object.freeze(payload.auditEvents.map(item => Object.freeze({ ...item }))),
    auditChain: Object.freeze(payload.auditChain.map(item => Object.freeze({ ...item }))),
    checkpointOutbox: Object.freeze(payload.checkpointOutbox.map(item => Object.freeze({ ...item }))),
    archiveEntries: Object.freeze([...payload.archiveEntries]),
  });
  return Object.freeze({ payload: frozenPayload, payloadDigest: sha256(canonicalJson(frozenPayload)) });
}

export function serializeLotteryEvidenceCaptureRecoverySnapshot(
  snapshot: LotteryEvidenceCaptureRecoverySnapshot,
): string {
  const recreated = createLotteryEvidenceCaptureRecoverySnapshot(snapshot.payload);
  if (recreated.payloadDigest !== snapshot.payloadDigest) {
    throw new Error("Recovery snapshot payload digest mismatch");
  }
  return canonicalJson(recreated);
}

export function parseLotteryEvidenceCaptureRecoverySnapshot(
  serialized: string,
): LotteryEvidenceCaptureRecoverySnapshot {
  let parsed: unknown;
  try { parsed = JSON.parse(serialized); } catch { throw new Error("Recovery snapshot is not valid JSON"); }
  if (!exactKeys(parsed, ["payload", "payloadDigest"])) {
    throw new Error("Recovery snapshot envelope is malformed");
  }
  const envelope = parsed as Record<string, unknown>;
  if (typeof envelope.payloadDigest !== "string" || !HASH_PATTERN.test(envelope.payloadDigest)) {
    throw new Error("Recovery snapshot envelope is malformed");
  }
  const snapshot = createLotteryEvidenceCaptureRecoverySnapshot(
    envelope.payload as LotteryEvidenceCaptureRecoverySnapshotPayload,
  );
  if (snapshot.payloadDigest !== envelope.payloadDigest || serializeLotteryEvidenceCaptureRecoverySnapshot(snapshot) !== serialized) {
    throw new Error("Recovery snapshot digest or canonical encoding mismatch");
  }
  return snapshot;
}

/**
 * Verify the snapshot against a separately supplied signed anchor and trusted
 * archive keys. This is validation only: it does not write to any restore target.
 */
export async function verifyLotteryEvidenceCaptureRecoverySnapshot(input: {
  readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
  readonly anchor: LotteryEvidenceCaptureIndependentRecoveryAnchorStatement;
  readonly anchorTrustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
  readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
}): Promise<{ readonly valid: boolean; readonly errors: readonly string[] }> {
  const errors: string[] = [];
  try {
    const snapshot = parseLotteryEvidenceCaptureRecoverySnapshot(
      serializeLotteryEvidenceCaptureRecoverySnapshot(input.snapshot),
    );
    const anchorCheck = await verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: input.anchor,
      trustedKeys: input.anchorTrustedKeys,
    });
    if (!anchorCheck.valid) errors.push(...anchorCheck.errors);
    if (input.anchor.checkpointSequence > input.anchor.auditEventSequence) {
      errors.push("anchor_checkpoint_sequence_exceeds_audit_sequence");
    }
    const payload = snapshot.payload;
    const anchoredAuditHash = input.anchor.auditEventSequence === 0
      ? ZERO_HASH
      : payload.auditChain[input.anchor.auditEventSequence - 1]?.chainHash ?? null;
    if (payload.auditChain.length < input.anchor.auditEventSequence ||
        anchoredAuditHash !== input.anchor.auditHeadHash) {
      errors.push("snapshot_audit_prefix_does_not_match_anchor");
    }

    const archiveReader: LotteryEvidenceCaptureAuditCheckpointArchiveReader = {
      async list() {
        return payload.archiveEntries.map(entryJson =>
          parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entryJson).record.archiveRecordId);
      },
      async get(archiveRecordId: string) {
        const entryJson = payload.archiveEntries.find(value =>
          parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(value).record.archiveRecordId === archiveRecordId);
        return entryJson ?? null;
      },
    };
    const archiveCheck = payload.archiveEntries.length === 0
      ? {
          valid: input.anchor.archiveSequence === 0 &&
            input.anchor.archiveHeadCheckpointDigest === null,
          headArchiveSequence: 0,
          headCheckpointDigest: null as string | null,
          verifiedRecordCount: 0,
          errors: [] as readonly string[],
        }
      : await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: archiveReader,
          trustedKeys: input.archiveTrustedKeys,
        });
    if (!archiveCheck.valid) {
      if (archiveCheck.errors.length > 0) {
        errors.push(...archiveCheck.errors.map(error => "snapshot_" + error));
      } else {
        errors.push("snapshot_archive_genesis_does_not_match_anchor");
      }
    }
    const anchoredArchiveEntry = input.anchor.archiveSequence > 0
      ? payload.archiveEntries[input.anchor.archiveSequence - 1]
      : null;
    const anchoredArchiveDigest = anchoredArchiveEntry
      ? parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(anchoredArchiveEntry).record.checkpointDigest
      : null;
    if (archiveCheck.headArchiveSequence < input.anchor.archiveSequence ||
        input.anchor.archiveSequence > payload.archiveEntries.length ||
        anchoredArchiveDigest !== input.anchor.archiveHeadCheckpointDigest) {
      errors.push("snapshot_archive_prefix_does_not_match_anchor");
    }
    const outboxByCheckpointSequence = new Map<number, LotteryEvidenceCaptureRecoverySnapshotOutboxRow>();
    const archiveByCheckpointSequence = new Map<number, {
      readonly entry: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry;
      readonly entryJson: string;
    }>();
    const archiveRecordIds = new Set<string>();
    for (const entryJson of payload.archiveEntries) {
      const entry = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entryJson);
      if (archiveRecordIds.has(entry.record.archiveRecordId)) {
        errors.push("snapshot_archive_record_id_duplicated_" + entry.record.archiveRecordId);
      }
      archiveRecordIds.add(entry.record.archiveRecordId);
      archiveByCheckpointSequence.set(entry.record.checkpoint.sequence, { entry, entryJson });
    }

    // A signed checkpoint is meaningful only when its Merkle root and head hash
    // describe the exact audit-chain prefix in this same snapshot.
    let unarchivedPreparedCount = 0;
    for (let outboxIndex = 0; outboxIndex < payload.checkpointOutbox.length; outboxIndex += 1) {
      const row = payload.checkpointOutbox[outboxIndex];
      outboxByCheckpointSequence.set(row.checkpointSequence, row);
      const checkpoint = JSON.parse(row.checkpointJson) as LotteryEvidenceCaptureAuditCheckpoint;
      if (checkpoint.sequence !== row.checkpointSequence ||
          checkpoint.sequence > payload.auditChain.length) {
        errors.push("snapshot_checkpoint_sequence_outside_audit_chain_" + row.checkpointSequence);
      } else {
        const prefix = payload.auditChain.slice(0, checkpoint.sequence).map(chainRow => ({
          sequence: chainRow.sequence,
          idempotency_key: chainRow.idempotencyKey,
          event_hash: chainRow.eventHash,
          previous_chain_hash: chainRow.previousChainHash,
          chain_hash: chainRow.chainHash,
          algorithm_version: chainRow.algorithmVersion,
        }));
        const expectedHead = checkpoint.sequence === 0
          ? ZERO_HASH
          : prefix.at(-1)?.chain_hash ?? null;
        let rootMatches = false;
        try {
          rootMatches = createLotteryEvidenceCaptureAuditMerkleRoot(prefix) === checkpoint.rootHash;
        } catch {
          rootMatches = false;
        }
        if (!rootMatches || expectedHead !== checkpoint.headChainHash) {
          errors.push("snapshot_checkpoint_audit_prefix_mismatch_" + row.checkpointSequence);
        }
      }

      if (row.archiveEntryJson !== null) {
        const preparedEntry = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(row.archiveEntryJson);
        const trusted = await input.archiveTrustedKeys.resolve(
          preparedEntry.record.keyId,
          preparedEntry.record.keyVersion,
        );
        if (row.checkpointJson !== canonicalJson(preparedEntry.record.checkpoint)) {
          errors.push("snapshot_outbox_checkpoint_archive_payload_mismatch_" + row.checkpointSequence);
        }
        if (!trusted || trusted.status !== "trusted" ||
            !verifyLotteryEvidenceCaptureAuditCheckpointSignature(
              checkpoint,
              trusted.publicKey,
            )) {
          errors.push("snapshot_outbox_checkpoint_signature_invalid_" + row.checkpointSequence);
        }

        const archived = archiveByCheckpointSequence.get(row.checkpointSequence);
        if (archived) {
          if (archived.entryJson !== row.archiveEntryJson ||
              archived.entry.record.archiveRecordId !== row.archiveRecordId ||
              row.checkpointJson !== canonicalJson(archived.entry.record.checkpoint)) {
            errors.push("snapshot_outbox_archive_bytes_mismatch_" + row.checkpointSequence);
          }
        } else if (row.state !== "prepared") {
          errors.push("snapshot_outbox_archive_entry_missing_" + row.checkpointSequence);
        } else {
          unarchivedPreparedCount += 1;
          if (archiveRecordIds.has(preparedEntry.record.archiveRecordId)) {
            errors.push("snapshot_prepared_archive_record_id_already_present_" + row.checkpointSequence);
          }
          if (outboxIndex !== payload.checkpointOutbox.length - 1 || unarchivedPreparedCount > 1) {
            errors.push("snapshot_multiple_or_nonterminal_prepared_archive_entries");
          }
          // A prepared entry may be the exact next write after a crash. Verify
          // its signed link against the complete archive prefix plus candidate.
          const candidateChain = [
            ...payload.archiveEntries.map(parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry),
            preparedEntry,
          ];
          const candidateVerification = await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
            entries: candidateChain,
            trustedKeys: input.archiveTrustedKeys,
          });
          if (!candidateVerification.valid) {
            errors.push(...candidateVerification.errors.map(error =>
              "snapshot_prepared_archive_" + row.checkpointSequence + "_" + error));
          }
        }
      }

      if (row.state === "archived_verified" && !archiveByCheckpointSequence.has(row.checkpointSequence)) {
        errors.push("snapshot_archived_outbox_entry_missing_" + row.checkpointSequence);
      }
    }

    // Every archived record must be represented by exactly one matching outbox
    // row. An independently signed but unrelated archive entry is not accepted.
    for (const [checkpointSequence, archived] of archiveByCheckpointSequence) {
      const row = outboxByCheckpointSequence.get(checkpointSequence);
      if (!row || (row.state !== "prepared" && row.state !== "archived_verified") ||
          row.archiveEntryJson !== archived.entryJson ||
          row.archiveRecordId !== archived.entry.record.archiveRecordId) {
        errors.push("snapshot_archive_entry_missing_outbox_" + checkpointSequence);
      }
    }

    if (input.anchor.checkpointSequence > 0) {
      const anchoredCheckpointEntry = outboxByCheckpointSequence.get(input.anchor.checkpointSequence);
      const anchoredCheckpointArchive = archiveByCheckpointSequence.get(input.anchor.checkpointSequence);
      if (!anchoredCheckpointEntry || !anchoredCheckpointArchive ||
          anchoredCheckpointEntry.state !== "archived_verified" ||
          anchoredCheckpointEntry.archiveEntryJson !== anchoredCheckpointArchive.entryJson ||
          anchoredCheckpointEntry.checkpointJson !== canonicalJson(anchoredCheckpointArchive.entry.record.checkpoint) ||
          anchoredCheckpointArchive.entry.record.checkpointDigest !== input.anchor.checkpointDigest) {
        errors.push("snapshot_checkpoint_prefix_does_not_match_anchor");
      }
    }
    if (input.anchor.checkpointSequence === 0 && input.anchor.checkpointDigest !== null) {
      errors.push("snapshot_checkpoint_genesis_does_not_match_anchor");
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "recovery_snapshot_invalid");
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
