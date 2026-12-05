import { sign, verify, type KeyObject } from "node:crypto";
import {
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";

export interface LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry {
  /** Monotonic archive position, independent of the audit-event checkpoint sequence. */
  readonly archiveSequence: number;
  /** Digest of the immediately preceding archive record; null only at genesis. */
  readonly previousCheckpointDigest: string | null;
  readonly record: LotteryEvidenceCaptureAuditCheckpointArchiveRecord;
  /** Ed25519 signature binding the archive position and predecessor to this record. */
  readonly linkSignature: string;
}

export interface LotteryEvidenceCaptureAuditCheckpointArchiveChainVerification {
  readonly valid: boolean;
  readonly verifiedRecordCount: number;
  readonly headArchiveSequence: number;
  readonly headCheckpointDigest: string | null;
  readonly errors: readonly string[];
}

function linkPayload(input: {
  readonly archiveSequence: number;
  readonly previousCheckpointDigest: string | null;
  readonly record: LotteryEvidenceCaptureAuditCheckpointArchiveRecord;
}): string {
  return JSON.stringify({
    domain: "mystic-lottery-evidence-checkpoint-archive-link-v1",
    archiveSequence: input.archiveSequence,
    previousCheckpointDigest: input.previousCheckpointDigest,
    archiveRecordId: input.record.archiveRecordId,
    keyId: input.record.keyId,
    keyVersion: input.record.keyVersion,
    checkpointDigest: input.record.checkpointDigest,
  });
}

/** Create the signed link metadata that must be retained with the archive record. */
export function createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(input: {
  readonly archiveSequence: number;
  readonly previousCheckpointDigest: string | null;
  readonly record: LotteryEvidenceCaptureAuditCheckpointArchiveRecord;
  readonly privateKey: KeyObject;
}): LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry {
  if (input.privateKey.type !== "private" || input.privateKey.asymmetricKeyType !== "ed25519") {
    throw new Error("Checkpoint archive link requires an Ed25519 private key");
  }
  if (!Number.isSafeInteger(input.archiveSequence) || input.archiveSequence < 1) {
    throw new Error("Checkpoint archive sequence must be a positive safe integer");
  }
  if (input.previousCheckpointDigest !== null &&
      !/^[a-f0-9]{64}$/.test(input.previousCheckpointDigest)) {
    throw new Error("Previous checkpoint digest is malformed");
  }
  const signature = sign(
    null,
    Buffer.from(linkPayload(input), "utf8"),
    input.privateKey,
  ).toString("base64");
  return {
    archiveSequence: input.archiveSequence,
    previousCheckpointDigest: input.previousCheckpointDigest,
    record: input.record,
    linkSignature: signature,
  };
}

/**
 * Verifies the ordered archive history. archiveSequence counts retained
 * checkpoint records; checkpoint.sequence counts audit entries covered by a
 * checkpoint. The signed link metadata must be stored alongside each record.
 *
 * The first retained entry must be genesis (archiveSequence=1 and
 * previousCheckpointDigest=null). Callers must supply the complete chain from
 * genesis; a partial tail cannot establish continuity.
 */
export async function verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain(input: {
  readonly entries: readonly LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[];
  readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
}): Promise<LotteryEvidenceCaptureAuditCheckpointArchiveChainVerification> {
  const errors: string[] = [];
  let previousCheckpointDigest: string | null = null;
  let previousCheckpointSequence = -1;
  let verifiedRecordCount = 0;

  for (let index = 0; index < input.entries.length; index += 1) {
    const entry = input.entries[index];
    const position = index + 1;

    if (!Number.isSafeInteger(entry.archiveSequence) || entry.archiveSequence !== position) {
      errors.push("archive_sequence_gap_or_reordering_at_" + position);
    }
    if (entry.previousCheckpointDigest !== previousCheckpointDigest) {
      errors.push("previous_checkpoint_digest_mismatch_at_" + position);
    }

    const checkpointSequence = entry.record?.checkpoint?.sequence;
    if (!Number.isSafeInteger(checkpointSequence) ||
        checkpointSequence < 0 ||
        checkpointSequence <= previousCheckpointSequence) {
      errors.push("checkpoint_sequence_not_increasing_at_" + position);
    }

    const verification = await verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      record: entry.record,
      trustedKeys: input.trustedKeys,
    });
    if (!verification.valid) {
      errors.push(...verification.errors.map(error => "archive_record_" + position + "_" + error));
    } else {
      verifiedRecordCount += 1;
    }

    try {
      const trusted = await input.trustedKeys.resolve(entry.record.keyId, entry.record.keyVersion);
      const signature = Buffer.from(entry.linkSignature, "base64");
      const signatureCanonical = signature.toString("base64") === entry.linkSignature;
      const linkValid = trusted?.status === "trusted" &&
        signatureCanonical &&
        trusted.publicKey.type === "public" &&
        trusted.publicKey.asymmetricKeyType === "ed25519" &&
        verify(
          null,
          Buffer.from(linkPayload(entry), "utf8"),
          trusted.publicKey,
          signature,
        );
      if (!linkValid) errors.push("archive_link_signature_invalid_at_" + position);
    } catch {
      errors.push("archive_link_signature_invalid_at_" + position);
    }

    previousCheckpointDigest = entry.record?.checkpointDigest ?? null;
    if (Number.isSafeInteger(checkpointSequence) && checkpointSequence >= 0) {
      previousCheckpointSequence = checkpointSequence;
    }
  }

  return {
    valid: errors.length === 0 && input.entries.length > 0,
    verifiedRecordCount,
    headArchiveSequence: input.entries.length,
    headCheckpointDigest: previousCheckpointDigest,
    errors: input.entries.length === 0 ? [...errors, "archive_chain_empty"] : errors,
  };
}
