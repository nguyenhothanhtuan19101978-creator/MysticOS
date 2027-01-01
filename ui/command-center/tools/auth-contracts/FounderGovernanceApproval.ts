import { createHash } from "node:crypto";

export const FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION = 1 as const;
export const FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM = "sha256" as const;
export const FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION =
  "mysticos-founder-governance-json-v1" as const;
export const FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM =
  "Ed25519" as const;
export const FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS = 60_000;
export const FOUNDER_GOVERNANCE_APPROVAL_MAX_CHANGE_SET_BYTES = 1024 * 1024;

const APPROVAL_DOMAIN = "MysticOS.FounderGovernanceApproval";
const MAX_CANONICAL_NODES = 10_000;
const MAX_CANONICAL_DEPTH = 32;

export type FounderGovernanceJsonValue =
  | null
  | boolean
  | number
  | string
  | readonly FounderGovernanceJsonValue[]
  | { readonly [key: string]: FounderGovernanceJsonValue };

/** Action, resource, and change set are supplied only by a trusted server caller. */
export interface FounderGovernanceApprovalIntent {
  readonly action: string;
  readonly resource: string;
  readonly changeSet: FounderGovernanceJsonValue;
}

export interface FounderGovernanceApprovalUnsignedRecord {
  readonly schemaVersion: typeof FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION;
  readonly approvalId: string;
  readonly founderId: string;
  readonly founderSessionId: string;
  readonly action: string;
  readonly resource: string;
  readonly requestDigest: string;
  readonly digestAlgorithm: typeof FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM;
  readonly canonicalizationVersion: typeof FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION;
  readonly policyRevision: string;
  readonly approvedAt: number;
  readonly expiresAt: number;
  readonly nonce: string;
  readonly signatureAlgorithm: typeof FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM;
  readonly signingKeyId: string;
}

export interface FounderGovernanceApprovalRecord extends FounderGovernanceApprovalUnsignedRecord {
  readonly signature: string;
}

/** The signer owns private-key custody; no key material is accepted from a request. */
export interface FounderGovernanceApprovalSigner {
  readonly keyId: string;
  sign(payload: Uint8Array): Uint8Array | Promise<Uint8Array>;
}

/** The verifier resolves trusted public keys by key ID; enforcement will use this port. */
export interface FounderGovernanceApprovalSignatureVerifier {
  verify(
    keyId: string,
    payload: Uint8Array,
    signature: Uint8Array,
  ): boolean | Promise<boolean>;
}

/**
 * Durable implementation is intentionally deferred to Tranche B-03.
 * create() must atomically persist the complete record and enforce unique approvalId/nonce.
 */
export interface FounderGovernanceApprovalStore {
  create(record: FounderGovernanceApprovalRecord): boolean | Promise<boolean>;
}

/**
 * Persistent one-time approval ledger used by the later enforcement tranche.
 * get() is read-only; consumeOnce() atomically marks a valid, unexpired record
 * as consumed and returns the stored immutable approval.
 */
export interface FounderGovernanceApprovalLedger
  extends FounderGovernanceApprovalStore {
  get(approvalId: string): FounderGovernanceApprovalRecord | null;
  consumeOnce(
    approvalId: string,
    nonce: string,
    now: number,
  ): FounderGovernanceApprovalRecord | null;
  close(): void;
}

export function validateFounderGovernancePolicyRevision(
  value: unknown,
): asserts value is string {
  assertBoundedText(value, "policy revision", 128);
}

export interface FounderGovernanceApprovalSnapshot {
  readonly action: string;
  readonly resource: string;
  readonly requestDigest: string;
}

export function createFounderGovernanceApprovalSnapshot(
  intent: FounderGovernanceApprovalIntent,
  policyRevision: string,
): FounderGovernanceApprovalSnapshot {
  validateFounderGovernancePolicyRevision(policyRevision);
  if (
    typeof intent !== "object" ||
    intent === null ||
    Array.isArray(intent) ||
    (Object.getPrototypeOf(intent) !== Object.prototype &&
      Object.getPrototypeOf(intent) !== null)
  ) {
    throw new Error("Invalid Founder governance approval intent");
  }

  const keys = Reflect.ownKeys(intent);
  if (
    keys.length !== 3 ||
    keys.some(
      (key) =>
        typeof key !== "string" ||
        !["action", "resource", "changeSet"].includes(key),
    )
  ) {
    throw new Error("Founder governance approval intent has unexpected fields");
  }

  const actionDescriptor = Object.getOwnPropertyDescriptor(intent, "action");
  const resourceDescriptor = Object.getOwnPropertyDescriptor(
    intent,
    "resource",
  );
  const changeSetDescriptor = Object.getOwnPropertyDescriptor(
    intent,
    "changeSet",
  );
  if (
    !actionDescriptor ||
    actionDescriptor.enumerable !== true ||
    !("value" in actionDescriptor) ||
    !resourceDescriptor ||
    resourceDescriptor.enumerable !== true ||
    !("value" in resourceDescriptor) ||
    !changeSetDescriptor ||
    changeSetDescriptor.enumerable !== true ||
    !("value" in changeSetDescriptor)
  ) {
    throw new Error(
      "Founder governance approval intent must contain data properties only",
    );
  }

  const action: unknown = actionDescriptor.value;
  const resource: unknown = resourceDescriptor.value;
  assertBoundedText(action, "action", 128);
  assertBoundedText(resource, "resource", 256);

  const canonicalEnvelope = canonicalizeFounderGovernanceJson({
    schemaVersion: FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION,
    canonicalizationVersion:
      FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
    policyRevision,
    action,
    resource,
    changeSet: changeSetDescriptor.value,
  });
  const requestDigest = createHash("sha256")
    .update(APPROVAL_DOMAIN, "utf8")
    .update("\0", "utf8")
    .update(canonicalEnvelope, "utf8")
    .digest("hex");

  return Object.freeze({ action, resource, requestDigest });
}

export function createFounderGovernanceApprovalDigest(
  intent: FounderGovernanceApprovalIntent,
  policyRevision: string,
): string {
  return createFounderGovernanceApprovalSnapshot(intent, policyRevision)
    .requestDigest;
}

/** Produces the exact bytes that the Ed25519 signer and verifier must use. */
export function createFounderGovernanceApprovalSigningPayload(
  record: FounderGovernanceApprovalUnsignedRecord,
): Uint8Array {
  const canonicalRecord = canonicalizeFounderGovernanceJson(record);
  return new TextEncoder().encode(APPROVAL_DOMAIN + "\n" + canonicalRecord);
}

/**
 * Deterministic JSON for the versioned approval digest.
 * Rejects accessors, non-plain objects, sparse arrays, cycles, and non-JSON values.
 */
export function canonicalizeFounderGovernanceJson(value: unknown): string {
  const ancestors = new Set<object>();
  const budget = { nodes: 0 };
  const canonical = serialize(value, ancestors, budget, 0);

  if (
    Buffer.byteLength(canonical, "utf8") >
    FOUNDER_GOVERNANCE_APPROVAL_MAX_CHANGE_SET_BYTES
  ) {
    throw new Error("Founder governance change set exceeds the maximum size");
  }

  return canonical;
}

export function hasFounderGovernanceControlCharacters(value: string): boolean {
  for (const character of value) {
    const codePoint = character.codePointAt(0);
    if (codePoint !== undefined && (codePoint <= 0x1f || codePoint === 0x7f))
      return true;
  }
  return false;
}
function assertBoundedText(
  value: unknown,
  label: string,
  maximumLength: number,
): asserts value is string {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > maximumLength ||
    value.trim() !== value ||
    hasFounderGovernanceControlCharacters(value)
  ) {
    throw new Error("Invalid Founder governance " + label);
  }
}
function serialize(
  value: unknown,
  ancestors: Set<object>,
  budget: { nodes: number },
  depth: number,
): string {
  budget.nodes += 1;
  if (budget.nodes > MAX_CANONICAL_NODES || depth > MAX_CANONICAL_DEPTH) {
    throw new Error(
      "Founder governance change set exceeds canonicalization limits",
    );
  }

  if (value === null) return "null";
  if (
    typeof value === "string" ||
    typeof value === "boolean" ||
    typeof value === "number"
  ) {
    if (typeof value === "number" && !Number.isFinite(value)) {
      throw new Error(
        "Founder governance change set contains a non-finite number",
      );
    }
    const encoded = JSON.stringify(value);
    if (typeof encoded !== "string") {
      throw new Error(
        "Founder governance change set contains an unsupported primitive",
      );
    }
    return encoded;
  }
  if (typeof value !== "object") {
    throw new Error("Founder governance change set contains a non-JSON value");
  }

  const current = value as object;
  if (ancestors.has(current)) {
    throw new Error("Founder governance change set contains a cycle");
  }

  ancestors.add(current);
  try {
    if (Array.isArray(value)) {
      if (value.length > MAX_CANONICAL_NODES) {
        throw new Error("Founder governance change set array is too large");
      }

      const ownKeys = Reflect.ownKeys(value);
      if (
        ownKeys.length !== value.length + 1 ||
        !ownKeys.includes("length") ||
        ownKeys.some(
          (key) =>
            key !== "length" &&
            (typeof key !== "string" ||
              !/^(0|[1-9][0-9]*)$/u.test(key) ||
              Number(key) >= value.length),
        )
      ) {
        throw new Error(
          "Founder governance change set contains a sparse or extended array",
        );
      }

      const items: string[] = [];
      for (let index = 0; index < value.length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(
          value,
          String(index),
        );
        if (
          !descriptor ||
          descriptor.enumerable !== true ||
          !("value" in descriptor)
        ) {
          throw new Error(
            "Founder governance change set contains an unsupported array item",
          );
        }
        items.push(serialize(descriptor.value, ancestors, budget, depth + 1));
      }
      return "[" + items.join(",") + "]";
    }

    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new Error(
        "Founder governance change set contains a non-plain object",
      );
    }

    const ownKeys = Reflect.ownKeys(value);
    if (
      ownKeys.some((key) => typeof key !== "string") ||
      ownKeys.length > MAX_CANONICAL_NODES
    ) {
      throw new Error(
        "Founder governance change set contains unsupported object keys",
      );
    }

    const keys = (ownKeys as string[]).sort();
    const entries: string[] = [];
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (
        !descriptor ||
        descriptor.enumerable !== true ||
        !("value" in descriptor)
      ) {
        throw new Error(
          "Founder governance change set contains an unsupported property",
        );
      }
      entries.push(
        JSON.stringify(key) +
          ":" +
          serialize(descriptor.value, ancestors, budget, depth + 1),
      );
    }
    return "{" + entries.join(",") + "}";
  } finally {
    ancestors.delete(current);
  }
}
