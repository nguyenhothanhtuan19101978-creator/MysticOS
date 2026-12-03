import { createHash, type KeyObject } from "node:crypto";
import {
  verifyLotteryEvidenceCaptureAuditCheckpointSignature,
  type LotteryEvidenceCaptureAuditCheckpoint,
} from "./LotteryEvidenceCaptureAuditCheckpoint.js";

export interface LotteryEvidenceCaptureAuditCheckpointArchiveRecord {
  readonly schemaVersion: 1;
  readonly archiveRecordId: string;
  readonly keyId: string;
  readonly keyVersion: number;
  readonly archivedAt: string;
  readonly checkpoint: LotteryEvidenceCaptureAuditCheckpoint;
  readonly checkpointDigest: string;
}

export interface LotteryEvidenceCaptureAuditCheckpointTrustedKey {
  readonly publicKey: KeyObject;
  readonly status: "trusted" | "revoked";
}

export interface LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver {
  resolve(keyId: string, keyVersion: number): Promise<LotteryEvidenceCaptureAuditCheckpointTrustedKey | null>;
}

export interface LotteryEvidenceCaptureAuditCheckpointArchivePublisher {
  /** Append a canonical record. Identical retries may be idempotent; replacement is forbidden. */
  append(record: LotteryEvidenceCaptureAuditCheckpointArchiveRecord): Promise<{ readonly archiveRecordId: string }>;
}

export interface LotteryEvidenceCaptureAuditCheckpointArchiveReader {
  get(archiveRecordId: string): Promise<LotteryEvidenceCaptureAuditCheckpointArchiveRecord | null>;
  list(): Promise<readonly LotteryEvidenceCaptureAuditCheckpointArchiveRecord[]>;
}

const HASH_PATTERN = /^[a-f0-9]{64}$/;
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Archive record contains a non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
    return "{" + entries.map(([key, entry]) => JSON.stringify(key) + ":" + canonicalJson(entry)).join(",") + "}";
  }
  throw new Error("Archive record contains a non-JSON value");
}

function canonicalCheckpoint(checkpoint: LotteryEvidenceCaptureAuditCheckpoint): string {
  return JSON.stringify({
    schemaVersion: checkpoint.schemaVersion,
    algorithm: checkpoint.algorithm,
    sequence: checkpoint.sequence,
    rootHash: checkpoint.rootHash,
    headChainHash: checkpoint.headChainHash,
    issuedAt: checkpoint.issuedAt,
    signature: checkpoint.signature,
  });
}

function isExactObject(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const actual = Object.keys(value as Record<string, unknown>).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

function isCheckpoint(value: unknown): value is LotteryEvidenceCaptureAuditCheckpoint {
  if (!isExactObject(value, [
    "schemaVersion", "algorithm", "sequence", "rootHash", "headChainHash", "issuedAt", "signature",
  ])) return false;
  const checkpoint = value as unknown as LotteryEvidenceCaptureAuditCheckpoint;
  return checkpoint.schemaVersion === 1 &&
    checkpoint.algorithm === "sha256-merkle-ed25519-v1" &&
    Number.isSafeInteger(checkpoint.sequence) && checkpoint.sequence >= 0 &&
    HASH_PATTERN.test(checkpoint.rootHash) &&
    HASH_PATTERN.test(checkpoint.headChainHash) &&
    typeof checkpoint.issuedAt === "string" &&
    Number.isFinite(Date.parse(checkpoint.issuedAt)) &&
    typeof checkpoint.signature === "string" &&
    checkpoint.signature.length > 0;
}

export function serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
  record: LotteryEvidenceCaptureAuditCheckpointArchiveRecord,
): string {
  return canonicalJson(record);
}

export function createLotteryEvidenceCaptureAuditCheckpointArchiveRecord(input: {
  readonly archiveRecordId: string;
  readonly keyId: string;
  readonly keyVersion: number;
  readonly archivedAt: string;
  readonly checkpoint: LotteryEvidenceCaptureAuditCheckpoint;
}): LotteryEvidenceCaptureAuditCheckpointArchiveRecord {
  if (!ID_PATTERN.test(input.archiveRecordId) || !ID_PATTERN.test(input.keyId)) {
    throw new Error("Archive record identity or key ID is malformed");
  }
  if (!Number.isSafeInteger(input.keyVersion) || input.keyVersion < 1) {
    throw new Error("Archive signing key version must be a positive safe integer");
  }
  if (!Number.isFinite(Date.parse(input.archivedAt)) || new Date(input.archivedAt).toISOString() !== input.archivedAt) {
    throw new Error("Archive archivedAt must be a canonical ISO timestamp");
  }
  if (!isCheckpoint(input.checkpoint)) throw new Error("Archive checkpoint is malformed or unsupported");
  const checkpoint = Object.freeze({ ...input.checkpoint });
  const checkpointDigest = createHash("sha256")
    .update(canonicalCheckpoint(checkpoint), "utf8")
    .digest("hex");
  return Object.freeze({
    schemaVersion: 1,
    archiveRecordId: input.archiveRecordId,
    keyId: input.keyId,
    keyVersion: input.keyVersion,
    archivedAt: input.archivedAt,
    checkpoint,
    checkpointDigest,
  });
}

export function parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
  serialized: string,
): LotteryEvidenceCaptureAuditCheckpointArchiveRecord {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Archive record is not valid JSON");
  }
  if (!isExactObject(parsed, [
    "schemaVersion", "archiveRecordId", "keyId", "keyVersion", "archivedAt", "checkpoint", "checkpointDigest",
  ])) throw new Error("Archive record fields are malformed");
  const value = parsed as unknown as LotteryEvidenceCaptureAuditCheckpointArchiveRecord;
  if (value.schemaVersion !== 1 ||
      !ID_PATTERN.test(value.archiveRecordId) ||
      !ID_PATTERN.test(value.keyId) ||
      !Number.isSafeInteger(value.keyVersion) || value.keyVersion < 1 ||
      typeof value.archivedAt !== "string" ||
      !Number.isFinite(Date.parse(value.archivedAt)) ||
      new Date(value.archivedAt).toISOString() !== value.archivedAt ||
      !isCheckpoint(value.checkpoint) ||
      !HASH_PATTERN.test(value.checkpointDigest)) {
    throw new Error("Archive record is malformed or uses an unsupported version");
  }
  const expectedDigest = createHash("sha256")
    .update(canonicalCheckpoint(value.checkpoint), "utf8")
    .digest("hex");
  if (expectedDigest !== value.checkpointDigest) throw new Error("Archive checkpoint digest mismatch");
  if (serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(value) !== serialized) {
    throw new Error("Archive record JSON is not canonical");
  }
  return Object.freeze({
    ...value,
    checkpoint: Object.freeze({ ...value.checkpoint }),
  });
}

export async function verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord(input: {
  readonly record: LotteryEvidenceCaptureAuditCheckpointArchiveRecord;
  readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
}): Promise<{ readonly valid: boolean; readonly errors: readonly string[] }> {
  const errors: string[] = [];
  const { record, trustedKeys } = input;
  try {
    const parsed = parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record),
    );
    const trusted = await trustedKeys.resolve(parsed.keyId, parsed.keyVersion);
    if (!trusted) errors.push("unknown_signing_key");
    else if (trusted.status !== "trusted") errors.push("signing_key_revoked");
    else if (!verifyLotteryEvidenceCaptureAuditCheckpointSignature(parsed.checkpoint, trusted.publicKey)) {
      errors.push("checkpoint_signature_invalid");
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "archive_record_invalid");
  }
  return { valid: errors.length === 0, errors };
}
