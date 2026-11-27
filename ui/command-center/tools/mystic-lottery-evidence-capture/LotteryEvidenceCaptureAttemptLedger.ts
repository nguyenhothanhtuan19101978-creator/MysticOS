import { createHash } from "node:crypto";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import type { LotteryEvidenceCaptureManifest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";

/**
 * Durable idempotency contract for one intentional evidence-capture attempt.
 *
 * captureAttemptId is supplied by the caller and MUST be reused for retries of
 * that same attempt. A deliberate recapture requires a new ID, even when the
 * requestId is unchanged.
 *
 * Implementations must provide atomic uniqueness/CAS semantics across workers.
 * An in-memory implementation is suitable for tests only, never production.
 */
export type LotteryEvidenceCaptureAttemptStatus = "reserved" | "stored" | "audited";

export interface LotteryEvidenceCaptureAttemptRecord {
  readonly captureAttemptId: string;
  readonly requestId: string;
  /** SHA-256 over canonicalValidatedLotteryEvidenceCaptureRequest(). */
  readonly requestFingerprint: string;
  readonly status: LotteryEvidenceCaptureAttemptStatus;
  /** Monotonically increasing CAS version, starting at zero. */
  readonly revision: number;
  readonly reservedAt: string;
  /** Persisted atomically with stored status so audit can be replayed after a crash. */
  readonly manifest?: LotteryEvidenceCaptureManifest;
  readonly contentHash?: string;
  readonly storageKey?: string;
  readonly storedAt?: string;
  readonly auditedAt?: string;
  /** Current exclusive worker lease; rotated on every successful claim. */
  readonly leaseOwner: string;
  readonly leaseToken: string;
  readonly leaseExpiresAt: string;
}

export type LotteryEvidenceCaptureAttemptReservation =
  | { readonly disposition: "acquired"; readonly record: LotteryEvidenceCaptureAttemptRecord }
  | { readonly disposition: "in_progress"; readonly record: LotteryEvidenceCaptureAttemptRecord }
  | { readonly disposition: "completed"; readonly record: LotteryEvidenceCaptureAttemptRecord }
  | { readonly disposition: "conflict"; readonly record: LotteryEvidenceCaptureAttemptRecord };

/**
 * Required persistence guarantees:
 * - reserve is atomic on captureAttemptId and compares requestFingerprint;
 * - reserved/stored records are exclusively leased; expired leases may be claimed
 *   with a new token and revision, fencing out the previous worker;
 * - stored records can be re-leased so audit can be replayed without refetching;
 * - a reused ID with a different requestFingerprint returns conflict;
 * - transitions are atomic compare-and-swap on revision and current status;
 * - markStored persists manifest, contentHash and storageKey in one atomic transition;
 * - duplicate identical transitions are idempotent and return the existing record;
 * - duplicate transitions with different payloads return conflict;
 * - records are durable and cannot be deleted or moved to an earlier status.
 */
export interface LotteryEvidenceCaptureAttemptLedger {
  reserve(input: {
    readonly captureAttemptId: string;
    readonly requestId: string;
    readonly requestFingerprint: string;
    readonly reservedAt: string;
    readonly leaseOwner: string;
    readonly leaseToken: string;
    readonly leaseExpiresAt: string;
  }): Promise<LotteryEvidenceCaptureAttemptReservation>;

  markStored(input: {
    readonly captureAttemptId: string;
    readonly expectedRevision: number;
    readonly leaseToken: string;
    readonly contentHash: string;
    readonly storageKey: string;
    readonly manifest: LotteryEvidenceCaptureManifest;
    readonly storedAt: string;
  }): Promise<
    | { readonly disposition: "advanced" | "already_applied"; readonly record: LotteryEvidenceCaptureAttemptRecord }
    | { readonly disposition: "conflict"; readonly record: LotteryEvidenceCaptureAttemptRecord }
  >;

  markAudited(input: {
    readonly captureAttemptId: string;
    readonly expectedRevision: number;
    readonly leaseToken: string;
    readonly auditedAt: string;
  }): Promise<
    | { readonly disposition: "advanced" | "already_applied"; readonly record: LotteryEvidenceCaptureAttemptRecord }
    | { readonly disposition: "conflict"; readonly record: LotteryEvidenceCaptureAttemptRecord }
  >;

  renewLease(input: {
    readonly captureAttemptId: string;
    readonly expectedRevision: number;
    readonly leaseToken: string;
    readonly renewedAt: string;
    readonly leaseExpiresAt: string;
  }): Promise<
    | { readonly disposition: "advanced"; readonly record: LotteryEvidenceCaptureAttemptRecord }
    | { readonly disposition: "conflict"; readonly record: LotteryEvidenceCaptureAttemptRecord }
  >;

  get(captureAttemptId: string): Promise<LotteryEvidenceCaptureAttemptRecord | null>;
}

const ATTEMPT_ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const SHA256 = /^sha256:[a-f0-9]{64}$/;
const STORAGE_KEY = /^sha256\/[a-f0-9]{2}\/[a-f0-9]{64}$/;

/**
 * Serializes validated request fields in a fixed order. Do not replace this
 * with JSON.stringify(request) because property insertion order from callers
 * must not change the idempotency fingerprint.
 */
export function canonicalValidatedLotteryEvidenceCaptureRequest(
  request: LotteryEvidenceCaptureRequest,
): string {
  return JSON.stringify({
    schemaVersion: request.schemaVersion,
    requestId: request.requestId,
    sourceId: request.sourceId,
    publisherId: request.publisherId,
    authority: request.authority,
    sourceUrl: request.sourceUrl,
    requestedBy: request.requestedBy,
    requestedAt: request.requestedAt,
    purpose: request.purpose,
    targetType: request.targetType,
    targetId: request.targetId,
    expectedMediaTypes: [...request.expectedMediaTypes],
  });
}

export function fingerprintLotteryEvidenceCaptureRequest(
  request: LotteryEvidenceCaptureRequest,
): string {
  return "sha256:" + createHash("sha256")
    .update(canonicalValidatedLotteryEvidenceCaptureRequest(request), "utf8")
    .digest("hex");
}

/** Shared validation for values passed to any durable ledger adapter. */
export function validateLotteryEvidenceCaptureAttemptIdentity(input: {
  readonly captureAttemptId: string;
  readonly requestId: string;
  readonly requestFingerprint: string;
}): void {
  if (!ATTEMPT_ID.test(input.captureAttemptId)) {
    throw new Error("captureAttemptId must be a stable identifier");
  }
  if (!ATTEMPT_ID.test(input.requestId)) {
    throw new Error("requestId must be a stable identifier");
  }
  if (!SHA256.test(input.requestFingerprint)) {
    throw new Error("requestFingerprint must be a SHA-256 fingerprint");
  }
}

/** Enforces the only permitted forward state transitions. */
export function assertLotteryEvidenceCaptureAttemptTransition(
  current: LotteryEvidenceCaptureAttemptStatus,
  next: LotteryEvidenceCaptureAttemptStatus,
): void {
  const allowed = current === "reserved" && next === "stored"
    || current === "stored" && next === "audited";
  if (!allowed) {
    throw new Error("Invalid evidence capture attempt transition: " + current + " -> " + next);
  }
}

/** Validates the immutable storage identity before a ledger records it. */
export function validateLotteryEvidenceCaptureAttemptStorage(
  contentHash: string,
  storageKey: string,
): void {
  if (!SHA256.test(contentHash)) {
    throw new Error("contentHash must be a SHA-256 digest");
  }
  const digest = contentHash.slice("sha256:".length);
  if (!STORAGE_KEY.test(storageKey) || storageKey !== "sha256/" + digest.slice(0, 2) + "/" + digest) {
    throw new Error("storageKey must be content-addressed by contentHash");
  }
}
