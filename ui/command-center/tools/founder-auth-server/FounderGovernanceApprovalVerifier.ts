import {
  createPublicKey,
  verify as verifySignature,
  type KeyObject,
} from "node:crypto";
import {
  FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
  FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
  FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
  createFounderGovernanceApprovalSigningPayload,
  hasFounderGovernanceControlCharacters,
  validateFounderGovernancePolicyRevision,
  type FounderGovernanceApprovalRecord,
  type FounderGovernanceApprovalSignatureVerifier,
  type FounderGovernanceApprovalUnsignedRecord,
} from "../auth-contracts/FounderGovernanceApproval.js";

const RECORD_KEYS = [
  "schemaVersion",
  "approvalId",
  "founderId",
  "founderSessionId",
  "action",
  "resource",
  "requestDigest",
  "digestAlgorithm",
  "canonicalizationVersion",
  "policyRevision",
  "approvedAt",
  "expiresAt",
  "nonce",
  "signatureAlgorithm",
  "signingKeyId",
  "signature",
] as const;
const ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const SESSION_PATTERN = /^[0-9a-f]{32}$/u;
const TOKEN_PATTERN = /^[0-9a-f]{64}$/u;
const DIGEST_PATTERN = /^[0-9a-f]{64}$/u;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]{86}$/u;

export interface FounderGovernancePublicKeyResolver {
  resolve(
    keyId: string,
  ):
    | KeyObject
    | string
    | Buffer
    | null
    | Promise<KeyObject | string | Buffer | null>;
}

/** Ed25519 verifier backed only by explicitly trusted, key-ID-addressed public keys. */
export class FounderGovernanceApprovalVerifier implements FounderGovernanceApprovalSignatureVerifier {
  private readonly keys: FounderGovernancePublicKeyResolver;

  constructor(keys: FounderGovernancePublicKeyResolver) {
    this.keys = keys;
  }

  async verify(
    keyId: string,
    payload: Uint8Array,
    signature: Uint8Array,
  ): Promise<boolean> {
    if (
      !validText(keyId, 128) ||
      !isUint8Array(payload) ||
      !isUint8Array(signature) ||
      signature.byteLength !== 64
    )
      return false;
    try {
      const resolved = await this.keys.resolve(keyId);
      if (!resolved) return false;
      let key: KeyObject;
      if (typeof resolved === "string" || Buffer.isBuffer(resolved)) {
        const pem = Buffer.isBuffer(resolved)
          ? resolved.toString("utf8")
          : resolved;
        if (!pem.includes("-----BEGIN PUBLIC KEY-----")) return false;
        key = createPublicKey(pem);
      } else {
        key = resolved;
        if (key.type !== "public") return false;
      }
      if (key.asymmetricKeyType !== "ed25519") return false;
      return verifySignature(
        null,
        Buffer.from(payload),
        key,
        Buffer.from(signature),
      );
    } catch {
      return false;
    }
  }

  async verifyRecord(input: unknown): Promise<boolean> {
    const record = snapshotRecord(input);
    if (!record) return false;
    try {
      const signature = Buffer.from(record.signature, "base64url");
      if (
        signature.byteLength !== 64 ||
        signature.toString("base64url") !== record.signature
      )
        return false;
      const unsigned: FounderGovernanceApprovalUnsignedRecord = {
        schemaVersion: record.schemaVersion,
        approvalId: record.approvalId,
        founderId: record.founderId,
        founderSessionId: record.founderSessionId,
        action: record.action,
        resource: record.resource,
        requestDigest: record.requestDigest,
        digestAlgorithm: record.digestAlgorithm,
        canonicalizationVersion: record.canonicalizationVersion,
        policyRevision: record.policyRevision,
        approvedAt: record.approvedAt,
        expiresAt: record.expiresAt,
        nonce: record.nonce,
        signatureAlgorithm: record.signatureAlgorithm,
        signingKeyId: record.signingKeyId,
      };
      return await this.verify(
        record.signingKeyId,
        createFounderGovernanceApprovalSigningPayload(unsigned),
        signature,
      );
    } catch {
      return false;
    }
  }
}

export function snapshotFounderGovernanceApprovalRecord(
  input: unknown,
): FounderGovernanceApprovalRecord | null {
  return snapshotRecord(input);
}

function snapshotRecord(
  input: unknown,
): FounderGovernanceApprovalRecord | null {
  try {
    if (typeof input !== "object" || input === null || Array.isArray(input))
      return null;
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(input);
    if (
      keys.length !== RECORD_KEYS.length ||
      keys.some(
        (key) =>
          typeof key !== "string" ||
          !RECORD_KEYS.includes(key as (typeof RECORD_KEYS)[number]),
      )
    )
      return null;
    const values: Record<string, unknown> = Object.create(null) as Record<
      string,
      unknown
    >;
    for (const key of RECORD_KEYS) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (
        !descriptor ||
        descriptor.enumerable !== true ||
        !("value" in descriptor)
      )
        return null;
      values[key] = descriptor.value;
    }
    if (
      values.schemaVersion !== FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION ||
      values.digestAlgorithm !== FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM ||
      values.canonicalizationVersion !==
        FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION ||
      values.signatureAlgorithm !==
        FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM ||
      typeof values.approvalId !== "string" ||
      !ID_PATTERN.test(values.approvalId) ||
      typeof values.founderId !== "string" ||
      !validText(values.founderId, 128) ||
      typeof values.founderSessionId !== "string" ||
      !SESSION_PATTERN.test(values.founderSessionId) ||
      typeof values.action !== "string" ||
      !validText(values.action, 128) ||
      typeof values.resource !== "string" ||
      !validText(values.resource, 256) ||
      typeof values.requestDigest !== "string" ||
      !DIGEST_PATTERN.test(values.requestDigest) ||
      typeof values.policyRevision !== "string" ||
      typeof values.nonce !== "string" ||
      !TOKEN_PATTERN.test(values.nonce) ||
      typeof values.signingKeyId !== "string" ||
      !validText(values.signingKeyId, 128) ||
      typeof values.signature !== "string" ||
      !BASE64URL_PATTERN.test(values.signature) ||
      !Number.isSafeInteger(values.approvedAt) ||
      (values.approvedAt as number) < 0 ||
      !Number.isSafeInteger(values.expiresAt) ||
      (values.expiresAt as number) <= (values.approvedAt as number) ||
      (values.expiresAt as number) - (values.approvedAt as number) >
        FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS
    )
      return null;
    validateFounderGovernancePolicyRevision(values.policyRevision);
    return Object.freeze(values) as unknown as FounderGovernanceApprovalRecord;
  } catch {
    return null;
  }
}

function isUint8Array(value: unknown): value is Uint8Array {
  return (
    ArrayBuffer.isView(value) &&
    Object.prototype.toString.call(value) === "[object Uint8Array]"
  );
}

function validText(value: unknown, maximum: number): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= maximum &&
    value.trim() === value &&
    !hasFounderGovernanceControlCharacters(value)
  );
}
