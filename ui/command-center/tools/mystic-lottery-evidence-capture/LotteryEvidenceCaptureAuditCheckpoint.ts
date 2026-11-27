import { createHash, sign, verify, type KeyObject } from "node:crypto";

export interface LotteryEvidenceCaptureAuditCheckpointEntry {
  readonly sequence: number;
  readonly idempotency_key: string;
  readonly event_hash: string;
  readonly previous_chain_hash: string;
  readonly chain_hash: string;
  readonly algorithm_version: number;
}

export interface LotteryEvidenceCaptureAuditCheckpoint {
  readonly schemaVersion: 1;
  readonly algorithm: "sha256-merkle-ed25519-v1";
  readonly sequence: number;
  readonly rootHash: string;
  readonly headChainHash: string;
  readonly issuedAt: string;
  readonly signature: string;
}

interface UnsignedCheckpoint {
  readonly schemaVersion: 1;
  readonly algorithm: "sha256-merkle-ed25519-v1";
  readonly sequence: number;
  readonly rootHash: string;
  readonly headChainHash: string;
  readonly issuedAt: string;
}

const HASH_PATTERN = /^[a-f0-9]{64}$/;
const GENESIS_HASH = "0".repeat(64);
const LEAF_DOMAIN = "mystic-lottery-evidence-audit-merkle-leaf-v1";
const NODE_DOMAIN = "mystic-lottery-evidence-audit-merkle-node-v1";
const EMPTY_DOMAIN = "mystic-lottery-evidence-audit-merkle-empty-v1";

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function canonicalEntry(entry: LotteryEvidenceCaptureAuditCheckpointEntry): string {
  return JSON.stringify({
    sequence: entry.sequence,
    idempotencyKey: entry.idempotency_key,
    eventHash: entry.event_hash,
    previousChainHash: entry.previous_chain_hash,
    chainHash: entry.chain_hash,
    algorithmVersion: entry.algorithm_version,
  });
}

function unsignedPayload(checkpoint: UnsignedCheckpoint): string {
  return JSON.stringify({
    schemaVersion: checkpoint.schemaVersion,
    algorithm: checkpoint.algorithm,
    sequence: checkpoint.sequence,
    rootHash: checkpoint.rootHash,
    headChainHash: checkpoint.headChainHash,
    issuedAt: checkpoint.issuedAt,
  });
}

function assertEd25519Key(key: KeyObject, expectedType: "private" | "public"): void {
  if (key.type !== expectedType || key.asymmetricKeyType !== "ed25519") {
    throw new Error("Audit checkpoint requires an Ed25519 " + expectedType + " key");
  }
}

export function createLotteryEvidenceCaptureAuditMerkleRoot(
  entries: readonly LotteryEvidenceCaptureAuditCheckpointEntry[],
): string {
  if (entries.some((entry, index) =>
    entry.sequence !== index + 1 ||
    !HASH_PATTERN.test(entry.event_hash) ||
    !HASH_PATTERN.test(entry.previous_chain_hash) ||
    !HASH_PATTERN.test(entry.chain_hash) ||
    !Number.isSafeInteger(entry.algorithm_version) ||
    entry.algorithm_version < 1 ||
    typeof entry.idempotency_key !== "string" ||
    entry.idempotency_key.length === 0
  )) {
    throw new Error("Audit checkpoint entries are malformed or out of sequence");
  }

  if (entries.length === 0) return sha256(EMPTY_DOMAIN);

  let level = entries.map(entry => sha256(LEAF_DOMAIN + "\n" + canonicalEntry(entry)));
  while (level.length > 1) {
    const next: string[] = [];
    for (let index = 0; index < level.length; index += 2) {
      const left = level[index];
      const right = level[index + 1] ?? left;
      next.push(sha256(NODE_DOMAIN + "\n" + left + right));
    }
    level = next;
  }
  return level[0];
}

export function createLotteryEvidenceCaptureAuditCheckpoint(
  entries: readonly LotteryEvidenceCaptureAuditCheckpointEntry[],
  privateKey: KeyObject,
  issuedAt = new Date().toISOString(),
): LotteryEvidenceCaptureAuditCheckpoint {
  assertEd25519Key(privateKey, "private");
  if (!Number.isFinite(Date.parse(issuedAt))) {
    throw new Error("Audit checkpoint issuedAt must be a valid timestamp");
  }
  const unsigned: UnsignedCheckpoint = {
    schemaVersion: 1,
    algorithm: "sha256-merkle-ed25519-v1",
    sequence: entries.length,
    rootHash: createLotteryEvidenceCaptureAuditMerkleRoot(entries),
    headChainHash: entries.at(-1)?.chain_hash ?? GENESIS_HASH,
    issuedAt,
  };
  const signature = sign(null, Buffer.from(unsignedPayload(unsigned), "utf8"), privateKey).toString("base64");
  return { ...unsigned, signature };
}

export function verifyLotteryEvidenceCaptureAuditCheckpointSignature(
  checkpoint: LotteryEvidenceCaptureAuditCheckpoint,
  publicKey: KeyObject,
): boolean {
  try {
    assertEd25519Key(publicKey, "public");
    if (checkpoint.schemaVersion !== 1 ||
        checkpoint.algorithm !== "sha256-merkle-ed25519-v1" ||
        !Number.isSafeInteger(checkpoint.sequence) ||
        checkpoint.sequence < 0 ||
        !HASH_PATTERN.test(checkpoint.rootHash) ||
        !HASH_PATTERN.test(checkpoint.headChainHash) ||
        !Number.isFinite(Date.parse(checkpoint.issuedAt)) ||
        typeof checkpoint.signature !== "string" ||
        checkpoint.signature.length === 0) {
      return false;
    }
    const unsigned: UnsignedCheckpoint = {
      schemaVersion: checkpoint.schemaVersion,
      algorithm: checkpoint.algorithm,
      sequence: checkpoint.sequence,
      rootHash: checkpoint.rootHash,
      headChainHash: checkpoint.headChainHash,
      issuedAt: checkpoint.issuedAt,
    };
    const signature = Buffer.from(checkpoint.signature, "base64");
    if (signature.toString("base64") !== checkpoint.signature) return false;
    return verify(null, Buffer.from(unsignedPayload(unsigned), "utf8"), publicKey, signature);
  } catch {
    return false;
  }
}
