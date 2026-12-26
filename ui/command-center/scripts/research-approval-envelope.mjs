import { verify as verifySignature } from "node:crypto";
import {
  parseTrustedReleaseKeyring,
  resolveTrustedReleaseKey,
} from "./release-keyring-policy.mjs";

const TRUST_STORE_KEYS = ["schemaVersion", "keyring", "principals"];
const PRINCIPAL_KEYS = [
  "signerId",
  "keyId",
  "roles",
  "subjectTypes",
  "scopeDigests",
];
const APPROVAL_KEYS = [
  "schemaVersion",
  "approvalId",
  "subjectType",
  "subjectDigest",
  "scopeDigest",
  "signerId",
  "signerRole",
  "keyId",
  "algorithm",
  "approvedAt",
  "expiresAt",
  "signature",
];
const PAYLOAD_KEYS = APPROVAL_KEYS.filter((key) => key !== "signature");
const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$/;
const ROLE_PATTERN = /^[a-z][a-z0-9-]{2,63}$/;
const SUBJECT_PATTERN = /^[a-z][a-z0-9-]{2,63}$/;
const DIGEST_PATTERN = /^sha256:[a-f0-9]{64}$/;
const SIGNATURE_PATTERN =
  /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
const SIGNING_CONTEXT = "MysticOS Mystic Number Lab research approval v1\n";

function isPlainRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function exactKeys(value, expected, label) {
  if (!isPlainRecord(value)) {
    throw new Error(label + " must be an object.");
  }
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (
    actual.length !== wanted.length ||
    actual.some((key, index) => key !== wanted[index])
  ) {
    throw new Error(label + " contains missing or unexpected fields.");
  }
}

function requireIdentifier(value, label, pattern = IDENTIFIER_PATTERN) {
  if (typeof value !== "string" || !pattern.test(value)) {
    throw new Error(label + " must be a valid identifier.");
  }
}

function requireDigest(value, label) {
  if (typeof value !== "string" || !DIGEST_PATTERN.test(value)) {
    throw new Error(label + " must be a lowercase SHA-256 digest.");
  }
}

function requireStringSet(value, pattern, label) {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.some((item) => typeof item !== "string" || !pattern.test(item)) ||
    new Set(value).size !== value.length
  ) {
    throw new Error(label + " must be a non-empty unique string list.");
  }
  return Object.freeze([...value]);
}

function parseCanonicalTimestamp(value, label, nullable = false) {
  if (nullable && value === null) return null;
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
  ) {
    throw new Error(label + " must be a canonical UTC millisecond timestamp.");
  }
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) {
    throw new Error(label + " is not a valid timestamp.");
  }
  return parsed;
}

function canonicalize(value, path = "payload") {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error(path + " must not contain a non-finite number.");
    }
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return (
      "[" +
      value
        .map((item, index) => canonicalize(item, path + "[" + index + "]"))
        .join(",") +
      "]"
    );
  }
  if (!isPlainRecord(value)) {
    throw new Error(path + " contains an unsupported value.");
  }
  const keys = Object.keys(value).sort();
  return (
    "{" +
    keys
      .map((key) => {
        if (value[key] === undefined) {
          throw new Error(path + "." + key + " must not be undefined.");
        }
        return (
          JSON.stringify(key) + ":" + canonicalize(value[key], path + "." + key)
        );
      })
      .join(",") +
    "}"
  );
}

function validateApprovalPayload(payload) {
  exactKeys(payload, PAYLOAD_KEYS, "Research approval payload");
  if (payload.schemaVersion !== 1 || payload.algorithm !== "Ed25519") {
    throw new Error("Unsupported research approval schema or algorithm.");
  }

  requireIdentifier(payload.approvalId, "approvalId");
  requireIdentifier(payload.signerId, "signerId");
  requireIdentifier(payload.keyId, "keyId");
  requireIdentifier(payload.signerRole, "signerRole", ROLE_PATTERN);
  requireIdentifier(payload.subjectType, "subjectType", SUBJECT_PATTERN);
  requireDigest(payload.subjectDigest, "subjectDigest");
  requireDigest(payload.scopeDigest, "scopeDigest");

  const approvedAt = parseCanonicalTimestamp(payload.approvedAt, "approvedAt");
  const expiresAt = parseCanonicalTimestamp(
    payload.expiresAt,
    "expiresAt",
    true,
  );
  if (expiresAt !== null && expiresAt <= approvedAt) {
    throw new Error("expiresAt must be later than approvedAt.");
  }

  return Object.freeze({
    schemaVersion: payload.schemaVersion,
    approvalId: payload.approvalId,
    subjectType: payload.subjectType,
    subjectDigest: payload.subjectDigest,
    scopeDigest: payload.scopeDigest,
    signerId: payload.signerId,
    signerRole: payload.signerRole,
    keyId: payload.keyId,
    algorithm: payload.algorithm,
    approvedAt: payload.approvedAt,
    expiresAt: payload.expiresAt,
  });
}

/**
 * Trust store keeps the established release key lifecycle schema intact.
 * Research-specific grants bind each key to an identity, role, subject type
 * and exact scope digest.
 */
export function parseResearchApprovalTrustStore(trustStoreJson) {
  if (typeof trustStoreJson !== "string" || !trustStoreJson.trim()) {
    throw new Error(
      "An independently provisioned research approval trust store is required.",
    );
  }

  let store;
  try {
    store = JSON.parse(trustStoreJson);
  } catch {
    throw new Error("Research approval trust store must be valid JSON.");
  }

  exactKeys(store, TRUST_STORE_KEYS, "Research approval trust store");
  if (
    store.schemaVersion !== 1 ||
    !Array.isArray(store.principals) ||
    store.principals.length === 0
  ) {
    throw new Error("Unsupported or empty research approval trust store.");
  }

  const keyringJson = JSON.stringify(store.keyring);
  const keyring = parseTrustedReleaseKeyring(keyringJson);
  const seen = new Set();

  const principals = store.principals.map((principal, index) => {
    exactKeys(
      principal,
      PRINCIPAL_KEYS,
      "Research approval principal " + index,
    );
    requireIdentifier(principal.signerId, "principal.signerId");
    requireIdentifier(principal.keyId, "principal.keyId");

    if (!keyring.keys.some((entry) => entry.keyId === principal.keyId)) {
      throw new Error(
        "Research approval principal references an unknown key ID.",
      );
    }

    const binding = principal.signerId + "\n" + principal.keyId;
    if (seen.has(binding)) {
      throw new Error("Research approval signer/key bindings must be unique.");
    }
    seen.add(binding);

    return Object.freeze({
      signerId: principal.signerId,
      keyId: principal.keyId,
      roles: requireStringSet(principal.roles, ROLE_PATTERN, "principal.roles"),
      subjectTypes: requireStringSet(
        principal.subjectTypes,
        SUBJECT_PATTERN,
        "principal.subjectTypes",
      ),
      scopeDigests: requireStringSet(
        principal.scopeDigests,
        DIGEST_PATTERN,
        "principal.scopeDigests",
      ),
    });
  });

  return Object.freeze({
    schemaVersion: 1,
    keyringJson,
    keyring,
    principals: Object.freeze(principals),
  });
}

/** Build the domain-separated bytes that an external approver must sign. */
export function createResearchApprovalSignatureMessage(payload) {
  const validated = validateApprovalPayload(payload);
  return Buffer.from(SIGNING_CONTEXT + canonicalize(validated) + "\n", "utf8");
}

/**
 * Verify an approval against independently supplied expected evidence and
 * trust policy. This returns a verification result, never a run capability.
 */
export function verifyResearchApprovalEnvelope({
  envelope,
  trustStoreJson,
  expectedSubjectType,
  expectedSubjectDigest,
  expectedScopeDigest,
  now = Date.now(),
}) {
  exactKeys(envelope, APPROVAL_KEYS, "Research approval envelope");

  const payload = {};
  for (const key of PAYLOAD_KEYS) payload[key] = envelope[key];
  const validated = validateApprovalPayload(payload);

  if (!Number.isSafeInteger(now)) {
    throw new Error(
      "Research approval verification time must be a safe integer.",
    );
  }
  requireIdentifier(
    expectedSubjectType,
    "expectedSubjectType",
    SUBJECT_PATTERN,
  );
  requireDigest(expectedSubjectDigest, "expectedSubjectDigest");
  requireDigest(expectedScopeDigest, "expectedScopeDigest");

  if (validated.subjectType !== expectedSubjectType) {
    throw new Error(
      "Research approval subject type does not match expected evidence.",
    );
  }
  if (validated.subjectDigest !== expectedSubjectDigest) {
    throw new Error(
      "Research approval subject digest does not match expected evidence.",
    );
  }
  if (validated.scopeDigest !== expectedScopeDigest) {
    throw new Error(
      "Research approval scope digest does not match expected scope.",
    );
  }

  const approvedAt = parseCanonicalTimestamp(
    validated.approvedAt,
    "approvedAt",
  );
  const expiresAt = parseCanonicalTimestamp(
    validated.expiresAt,
    "expiresAt",
    true,
  );
  if (approvedAt > now) {
    throw new Error("Research approval is not yet effective.");
  }
  if (expiresAt !== null && now >= expiresAt) {
    throw new Error("Research approval has expired.");
  }

  const store = parseResearchApprovalTrustStore(trustStoreJson);
  const grant = store.principals.find(
    (entry) =>
      entry.signerId === validated.signerId && entry.keyId === validated.keyId,
  );
  if (
    !grant ||
    !grant.roles.includes(validated.signerRole) ||
    !grant.subjectTypes.includes(validated.subjectType) ||
    !grant.scopeDigests.includes(validated.scopeDigest)
  ) {
    throw new Error(
      "Research approval signer is not authorized for the declared role, subject and scope.",
    );
  }

  const keyEntry = store.keyring.keys.find(
    (entry) => entry.keyId === validated.keyId,
  );
  if (
    !keyEntry ||
    approvedAt < keyEntry.notBefore ||
    (keyEntry.notAfter !== null && approvedAt > keyEntry.notAfter)
  ) {
    throw new Error(
      "Research approval timestamp is outside the key validity period.",
    );
  }

  const trustedKey = resolveTrustedReleaseKey({
    keyringJson: store.keyringJson,
    keyId: validated.keyId,
    operation: "verify",
    now,
  });

  if (keyEntry.status !== "active") {
    throw new Error("Research approvals require an active signing key.");
  }

  if (
    typeof envelope.signature !== "string" ||
    !SIGNATURE_PATTERN.test(envelope.signature)
  ) {
    throw new Error("Research approval signature encoding is invalid.");
  }
  const signature = Buffer.from(envelope.signature, "base64");
  if (
    signature.length !== 64 ||
    signature.toString("base64") !== envelope.signature
  ) {
    throw new Error(
      "Research approval must contain a canonical 64-byte Ed25519 signature.",
    );
  }

  const message = createResearchApprovalSignatureMessage(validated);
  if (!verifySignature(null, message, trustedKey.publicKey, signature)) {
    throw new Error("Research approval Ed25519 signature verification failed.");
  }

  return Object.freeze({
    trustStatus: "SIGNED_RESEARCH_APPROVAL_VERIFIED",
    approvalId: validated.approvalId,
    subjectType: validated.subjectType,
    subjectDigest: validated.subjectDigest,
    scopeDigest: validated.scopeDigest,
    signerId: validated.signerId,
    signerRole: validated.signerRole,
    keyId: validated.keyId,
    approvedAt: validated.approvedAt,
    expiresAt: validated.expiresAt,
  });
}
