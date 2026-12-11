import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  type LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  type LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainVerification,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";

export interface LotteryEvidenceCaptureAuditCheckpointArchiveStoreVerification
  extends LotteryEvidenceCaptureAuditCheckpointArchiveChainVerification {
  readonly loadedRecordIds: readonly string[];
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Archive chain contains a non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
    return "{" + entries.map(([key, item]) =>
      JSON.stringify(key) + ":" + canonicalJson(item)).join(",") + "}";
  }
  throw new Error("Archive chain contains a non-JSON value");
}

function isExactObject(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const actual = Object.keys(value as Record<string, unknown>).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

/** Serialize the complete signed chain entry as canonical UTF-8 JSON for the publisher port. */
export function serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
  entry: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
): string {
  return canonicalJson(entry);
}

/** Parse exact canonical bytes; unknown fields and non-canonical encodings fail closed. */
export function parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
  serialized: string,
): LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Archive chain entry is not valid JSON");
  }
  if (!isExactObject(parsed, [
    "archiveSequence", "previousCheckpointDigest", "record", "linkSignature",
  ])) throw new Error("Archive chain entry fields are malformed");

  const value = parsed as {
    archiveSequence: number;
    previousCheckpointDigest: string | null;
    record: unknown;
    linkSignature: string;
  };
  if (!Number.isSafeInteger(value.archiveSequence) || value.archiveSequence < 1 ||
      !(value.previousCheckpointDigest === null ||
        (typeof value.previousCheckpointDigest === "string" &&
          /^[a-f0-9]{64}$/.test(value.previousCheckpointDigest))) ||
      typeof value.linkSignature !== "string" || value.linkSignature.length === 0 ||
      !value.record || typeof value.record !== "object" || Array.isArray(value.record)) {
    throw new Error("Archive chain entry is malformed");
  }

  const record = parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(canonicalJson(value.record));
  const entry: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry = {
    archiveSequence: value.archiveSequence,
    previousCheckpointDigest: value.previousCheckpointDigest,
    record,
    linkSignature: value.linkSignature,
  };
  if (serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry) !== serialized) {
    throw new Error("Archive chain entry JSON is not canonical");
  }
  return Object.freeze(entry);
}

/**
 * Persist one already-signed chain entry through the provider-neutral append port.
 * The provider must preserve exact bytes and enforce append-only/idempotent semantics.
 */
export async function appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(input: {
  readonly entry: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry;
  readonly publisher: LotteryEvidenceCaptureAuditCheckpointArchivePublisher;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}): Promise<{ readonly archiveRecordId: string }> {
  const coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
    input.dependency,
  ]).coordinator;
  return coordinator.runParticipant("archive.append", async () => {
    const serialized = serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(input.entry);
    const result = await input.publisher.append(serialized);
    if (result.archiveRecordId !== input.entry.record.archiveRecordId) {
      throw new Error("Archive publisher returned a mismatched record identity");
    }
    return Object.freeze({ archiveRecordId: result.archiveRecordId });
  });
}

/**
 * Load every listed entry in provider order and verify the full chain from genesis.
 * Missing objects, duplicate identities, malformed bytes and broken links fail closed.
 */
export async function readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain(input: {
  readonly reader: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
  readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
}): Promise<LotteryEvidenceCaptureAuditCheckpointArchiveStoreVerification> {
  const ids = await input.reader.list();
  const seen = new Set<string>();
  const entries: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[] = [];
  const errors: string[] = [];

  for (let index = 0; index < ids.length; index += 1) {
    const id = ids[index];
    if (seen.has(id)) {
      errors.push("duplicate_archive_record_id_at_" + (index + 1));
      continue;
    }
    seen.add(id);
    const serialized = await input.reader.get(id);
    if (serialized === null) {
      errors.push("archive_record_missing_at_" + (index + 1));
      continue;
    }
    try {
      const entry = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(serialized);
      if (entry.record.archiveRecordId !== id) {
        errors.push("archive_record_identity_mismatch_at_" + (index + 1));
        continue;
      }
      entries.push(entry);
    } catch (error) {
      errors.push("archive_record_parse_failed_at_" + (index + 1) + ":" +
        (error instanceof Error ? error.message : "unknown_error"));
    }
  }

  const verification = await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
    entries,
    trustedKeys: input.trustedKeys,
  });
  return {
    ...verification,
    valid: errors.length === 0 && verification.valid && entries.length === ids.length,
    errors: [...errors, ...verification.errors],
    loadedRecordIds: Object.freeze([...ids]),
  };
}
