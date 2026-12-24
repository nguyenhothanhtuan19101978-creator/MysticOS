import {
  createHash,
  createPublicKey,
  verify as verifySignature,
} from "node:crypto";
import type { KeyObject } from "node:crypto";

export const WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_ID =
  "mysticos.windows-writer-fencing" as const;
export const WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_VERSION = 1 as const;

const SHA256_PATTERN = /^[a-f0-9]{64}$/;
const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/;
const FILETIME_PATTERN = /^[0-9]{1,20}$/;
const CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const SIGNATURE_PATTERN =
  /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

export interface WindowsSupervisorWriterFenceRequest {
  readonly protocolId: typeof WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_ID;
  readonly protocolVersion: typeof WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_VERSION;
  readonly requestId: string;
  readonly coordinator: {
    readonly databaseId: string;
    readonly freezeId: string;
    readonly freezeEpoch: number;
    readonly mode: "FREEZING";
    readonly participantManifestSha256: string;
    readonly leaseInventorySha256: string;
    readonly activeLeaseCount: number;
  };
  readonly oldOwner: {
    readonly hostId: string;
    readonly bootSessionId: string;
    readonly pid: number;
    /** Decimal Windows FILETIME ticks captured through the retained process handle. */
    readonly processCreationFileTime: string;
    readonly processInstanceId: string;
    readonly serviceIdentity: string;
    readonly launchGeneration: number;
  };
  readonly newOwner: {
    readonly hostId: string;
    readonly bootSessionId: string;
    readonly processInstanceId: string;
    /** A fresh 32-byte base64url challenge, generated for this request only. */
    readonly challenge: string;
  };
  /** Every delegated writer boundary required by the host policy must appear here. */
  readonly delegatedWriterScopeIds: readonly string[];
  readonly delegatedWriterInventorySha256: string;
  readonly protectedStoreIdentitySha256: string;
}

export interface WindowsSupervisorWriterFenceDelegatedScopeResult {
  readonly scopeId: string;
  readonly decision: "FENCED";
}

export interface WindowsSupervisorWriterFenceAttestationPayload {
  readonly protocolId: typeof WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_ID;
  readonly protocolVersion: typeof WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_VERSION;
  readonly authorityId: string;
  readonly keyId: string;
  readonly attestationId: string;
  readonly decision: "FENCED_COMPLETE";
  readonly request: WindowsSupervisorWriterFenceRequest;
  readonly requestSha256: string;
  readonly supervisor: {
    readonly hostId: string;
    readonly bootSessionId: string;
  };
  readonly job: {
    readonly objectId: string;
    readonly launchGeneration: number;
    readonly closedLaunchGateGeneration: number;
    readonly containmentPolicySha256: string;
    readonly admittedProcessInventorySha256: string;
    readonly terminatedProcessInventorySha256: string;
  };
  readonly delegatedWriters: {
    readonly inventorySha256: string;
    readonly results: readonly WindowsSupervisorWriterFenceDelegatedScopeResult[];
  };
  readonly termination: {
    readonly requestedAt: string;
    readonly observedAt: string;
  };
  readonly evidence: {
    readonly reference: string;
    readonly sha256: string;
  };
}

export interface WindowsSupervisorWriterFenceAttestation {
  readonly payload: WindowsSupervisorWriterFenceAttestationPayload;
  readonly signatureBase64: string;
}

export type WindowsSupervisorWriterFenceResponse =
  | {
      readonly decision: "FENCED_COMPLETE";
      readonly attestation: WindowsSupervisorWriterFenceAttestation;
    }
  | {
      readonly decision: "FENCING_INCOMPLETE";
      readonly reasonCode: string;
    };

export interface WindowsSupervisorWriterFenceTrustedAuthority {
  readonly authorityId: string;
  readonly keyId: string;
  readonly publicKeyPem: string;
  readonly publicKeySha256: string;
}

export type WindowsSupervisorWriterFenceVerification =
  | {
      readonly valid: true;
      readonly decision: "FENCED_COMPLETE";
      readonly attestation: WindowsSupervisorWriterFenceAttestation;
    }
  | {
      readonly valid: false;
      readonly decision: "FENCING_INCOMPLETE";
      readonly reasonCode: string;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactKeys(
  value: Record<string, unknown>,
  expected: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const canonical = [...expected].sort();
  return (
    actual.length === canonical.length &&
    actual.every((key, index) => key === canonical[index])
  );
}

function isIdentifier(value: unknown): value is string {
  return typeof value === "string" && IDENTIFIER_PATTERN.test(value);
}

function isBoundedIdentityText(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value &&
    !Array.from(value).some((character) => {
      const code = character.charCodeAt(0);
      return code < 32 || code === 127;
    })
  );
}

function isSha256(value: unknown): value is string {
  return typeof value === "string" && SHA256_PATTERN.test(value);
}

function isSafePositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isSafeNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isCanonicalUtcTimestamp(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
}

function requireRecord(
  value: unknown,
  field: string,
  keys: readonly string[],
): Record<string, unknown> {
  if (!isRecord(value) || !hasExactKeys(value, keys)) {
    throw new Error(field + " has an invalid shape");
  }
  return value;
}

function validateRequest(
  value: unknown,
): asserts value is WindowsSupervisorWriterFenceRequest {
  const request = requireRecord(value, "request", [
    "protocolId",
    "protocolVersion",
    "requestId",
    "coordinator",
    "oldOwner",
    "newOwner",
    "delegatedWriterScopeIds",
    "delegatedWriterInventorySha256",
    "protectedStoreIdentitySha256",
  ]);
  if (
    request.protocolId !== WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_ID ||
    request.protocolVersion !==
      WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_VERSION ||
    !isIdentifier(request.requestId)
  ) {
    throw new Error("request protocol identity is invalid");
  }

  const coordinator = requireRecord(request.coordinator, "coordinator", [
    "databaseId",
    "freezeId",
    "freezeEpoch",
    "mode",
    "participantManifestSha256",
    "leaseInventorySha256",
    "activeLeaseCount",
  ]);
  if (
    !isIdentifier(coordinator.databaseId) ||
    !isIdentifier(coordinator.freezeId) ||
    !isSafeNonNegativeInteger(coordinator.freezeEpoch) ||
    coordinator.mode !== "FREEZING" ||
    !isSha256(coordinator.participantManifestSha256) ||
    !isSha256(coordinator.leaseInventorySha256) ||
    coordinator.activeLeaseCount !== 0
  ) {
    throw new Error("coordinator fencing identity is invalid");
  }

  const oldOwner = requireRecord(request.oldOwner, "oldOwner", [
    "hostId",
    "bootSessionId",
    "pid",
    "processCreationFileTime",
    "processInstanceId",
    "serviceIdentity",
    "launchGeneration",
  ]);
  if (
    !isIdentifier(oldOwner.hostId) ||
    !isIdentifier(oldOwner.bootSessionId) ||
    !isSafePositiveInteger(oldOwner.pid) ||
    typeof oldOwner.processCreationFileTime !== "string" ||
    !FILETIME_PATTERN.test(oldOwner.processCreationFileTime) ||
    /^0+$/.test(oldOwner.processCreationFileTime) ||
    !isIdentifier(oldOwner.processInstanceId) ||
    !isBoundedIdentityText(oldOwner.serviceIdentity) ||
    !isSafePositiveInteger(oldOwner.launchGeneration)
  ) {
    throw new Error("old process incarnation identity is invalid");
  }

  const newOwner = requireRecord(request.newOwner, "newOwner", [
    "hostId",
    "bootSessionId",
    "processInstanceId",
    "challenge",
  ]);
  if (
    !isIdentifier(newOwner.hostId) ||
    !isIdentifier(newOwner.bootSessionId) ||
    !isIdentifier(newOwner.processInstanceId) ||
    newOwner.hostId !== oldOwner.hostId ||
    newOwner.bootSessionId !== oldOwner.bootSessionId ||
    typeof newOwner.challenge !== "string" ||
    !CHALLENGE_PATTERN.test(newOwner.challenge)
  ) {
    throw new Error(
      "new coordinator identity or one-time challenge is invalid",
    );
  }

  if (
    !Array.isArray(request.delegatedWriterScopeIds) ||
    request.delegatedWriterScopeIds.length === 0 ||
    !request.delegatedWriterScopeIds.every(isIdentifier) ||
    new Set(request.delegatedWriterScopeIds).size !==
      request.delegatedWriterScopeIds.length
  ) {
    throw new Error("delegated writer scope inventory is invalid");
  }
  if (
    !isSha256(request.delegatedWriterInventorySha256) ||
    !isSha256(request.protectedStoreIdentitySha256)
  ) {
    throw new Error("protected-store or delegated-writer digest is invalid");
  }
}

function validateAttestationPayload(
  value: unknown,
): asserts value is WindowsSupervisorWriterFenceAttestationPayload {
  const payload = requireRecord(value, "attestation payload", [
    "protocolId",
    "protocolVersion",
    "authorityId",
    "keyId",
    "attestationId",
    "decision",
    "request",
    "requestSha256",
    "supervisor",
    "job",
    "delegatedWriters",
    "termination",
    "evidence",
  ]);
  if (
    payload.protocolId !== WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_ID ||
    payload.protocolVersion !==
      WINDOWS_SUPERVISOR_WRITER_FENCE_PROTOCOL_VERSION ||
    !isIdentifier(payload.authorityId) ||
    !isIdentifier(payload.keyId) ||
    !isIdentifier(payload.attestationId) ||
    payload.decision !== "FENCED_COMPLETE" ||
    !isSha256(payload.requestSha256)
  ) {
    throw new Error("attestation protocol identity or decision is invalid");
  }
  validateRequest(payload.request);

  const supervisor = requireRecord(payload.supervisor, "supervisor", [
    "hostId",
    "bootSessionId",
  ]);
  if (
    supervisor.hostId !== payload.request.oldOwner.hostId ||
    supervisor.bootSessionId !== payload.request.oldOwner.bootSessionId
  ) {
    throw new Error(
      "supervisor host or boot session does not match the old owner",
    );
  }

  const job = requireRecord(payload.job, "job", [
    "objectId",
    "launchGeneration",
    "closedLaunchGateGeneration",
    "containmentPolicySha256",
    "admittedProcessInventorySha256",
    "terminatedProcessInventorySha256",
  ]);
  if (
    !isIdentifier(job.objectId) ||
    job.launchGeneration !== payload.request.oldOwner.launchGeneration ||
    !isSafePositiveInteger(job.closedLaunchGateGeneration) ||
    !isSha256(job.containmentPolicySha256) ||
    !isSha256(job.admittedProcessInventorySha256) ||
    !isSha256(job.terminatedProcessInventorySha256)
  ) {
    throw new Error("Job Object or process inventory evidence is invalid");
  }

  const delegatedWriters = requireRecord(
    payload.delegatedWriters,
    "delegatedWriters",
    ["inventorySha256", "results"],
  );
  if (
    delegatedWriters.inventorySha256 !==
      payload.request.delegatedWriterInventorySha256 ||
    !Array.isArray(delegatedWriters.results)
  ) {
    throw new Error("delegated writer inventory digest or results are invalid");
  }
  const results = delegatedWriters.results;
  if (
    results.length !== payload.request.delegatedWriterScopeIds.length ||
    !results.every((entry) => {
      if (!isRecord(entry) || !hasExactKeys(entry, ["scopeId", "decision"]))
        return false;
      return isIdentifier(entry.scopeId) && entry.decision === "FENCED";
    })
  ) {
    throw new Error("delegated writer fencing results are incomplete");
  }
  const resultIds = results
    .map((entry) => (entry as { scopeId: string }).scopeId)
    .sort();
  const requiredIds = [...payload.request.delegatedWriterScopeIds].sort();
  if (
    new Set(resultIds).size !== resultIds.length ||
    resultIds.some((scopeId, index) => scopeId !== requiredIds[index])
  ) {
    throw new Error(
      "delegated writer results do not match the required scope inventory",
    );
  }

  const termination = requireRecord(payload.termination, "termination", [
    "requestedAt",
    "observedAt",
  ]);
  if (
    !isCanonicalUtcTimestamp(termination.requestedAt) ||
    !isCanonicalUtcTimestamp(termination.observedAt) ||
    Date.parse(termination.observedAt as string) <
      Date.parse(termination.requestedAt as string)
  ) {
    throw new Error("termination observation timestamps are invalid");
  }

  const evidence = requireRecord(payload.evidence, "evidence", [
    "reference",
    "sha256",
  ]);
  if (
    typeof evidence.reference !== "string" ||
    evidence.reference.length === 0 ||
    evidence.reference.length > 1_024 ||
    !isSha256(evidence.sha256)
  ) {
    throw new Error("fencing evidence reference or digest is invalid");
  }
}

/** Stable UTF-8 bytes for request hashing and the supervisor's signed challenge. */
export function serializeWindowsSupervisorWriterFenceRequest(
  request: WindowsSupervisorWriterFenceRequest,
): string {
  return JSON.stringify({
    protocolId: request.protocolId,
    protocolVersion: request.protocolVersion,
    requestId: request.requestId,
    coordinator: {
      databaseId: request.coordinator.databaseId,
      freezeId: request.coordinator.freezeId,
      freezeEpoch: request.coordinator.freezeEpoch,
      mode: request.coordinator.mode,
      participantManifestSha256: request.coordinator.participantManifestSha256,
      leaseInventorySha256: request.coordinator.leaseInventorySha256,
      activeLeaseCount: request.coordinator.activeLeaseCount,
    },
    oldOwner: {
      hostId: request.oldOwner.hostId,
      bootSessionId: request.oldOwner.bootSessionId,
      pid: request.oldOwner.pid,
      processCreationFileTime: request.oldOwner.processCreationFileTime,
      processInstanceId: request.oldOwner.processInstanceId,
      serviceIdentity: request.oldOwner.serviceIdentity,
      launchGeneration: request.oldOwner.launchGeneration,
    },
    newOwner: {
      hostId: request.newOwner.hostId,
      bootSessionId: request.newOwner.bootSessionId,
      processInstanceId: request.newOwner.processInstanceId,
      challenge: request.newOwner.challenge,
    },
    delegatedWriterScopeIds: [...request.delegatedWriterScopeIds].sort(),
    delegatedWriterInventorySha256: request.delegatedWriterInventorySha256,
    protectedStoreIdentitySha256: request.protectedStoreIdentitySha256,
  });
}

export function sha256WindowsSupervisorWriterFenceRequest(
  request: WindowsSupervisorWriterFenceRequest,
): string {
  return createHash("sha256")
    .update(serializeWindowsSupervisorWriterFenceRequest(request), "utf8")
    .digest("hex");
}

/** Stable UTF-8 bytes signed with Ed25519 by the independent Windows supervisor. */
export function serializeWindowsSupervisorWriterFenceAttestation(
  payload: WindowsSupervisorWriterFenceAttestationPayload,
): string {
  return JSON.stringify({
    protocolId: payload.protocolId,
    protocolVersion: payload.protocolVersion,
    authorityId: payload.authorityId,
    keyId: payload.keyId,
    attestationId: payload.attestationId,
    decision: payload.decision,
    request: JSON.parse(
      serializeWindowsSupervisorWriterFenceRequest(payload.request),
    ),
    requestSha256: payload.requestSha256,
    supervisor: {
      hostId: payload.supervisor.hostId,
      bootSessionId: payload.supervisor.bootSessionId,
    },
    job: {
      objectId: payload.job.objectId,
      launchGeneration: payload.job.launchGeneration,
      closedLaunchGateGeneration: payload.job.closedLaunchGateGeneration,
      containmentPolicySha256: payload.job.containmentPolicySha256,
      admittedProcessInventorySha256:
        payload.job.admittedProcessInventorySha256,
      terminatedProcessInventorySha256:
        payload.job.terminatedProcessInventorySha256,
    },
    delegatedWriters: {
      inventorySha256: payload.delegatedWriters.inventorySha256,
      results: [...payload.delegatedWriters.results]
        .sort((left, right) => left.scopeId.localeCompare(right.scopeId))
        .map((result) => ({
          scopeId: result.scopeId,
          decision: result.decision,
        })),
    },
    termination: {
      requestedAt: payload.termination.requestedAt,
      observedAt: payload.termination.observedAt,
    },
    evidence: {
      reference: payload.evidence.reference,
      sha256: payload.evidence.sha256,
    },
  });
}

function publicKeyFingerprint(key: KeyObject): string {
  return createHash("sha256")
    .update(key.export({ type: "spki", format: "der" }))
    .digest("hex");
}

function invalid(reasonCode: string): WindowsSupervisorWriterFenceVerification {
  return { valid: false, decision: "FENCING_INCOMPLETE", reasonCode };
}

/**
 * Verifies a request-bound Ed25519 supervisor assertion. It never treats a
 * refusal, malformed payload, mismatched challenge, unknown key or bad
 * signature as a successful fence.
 */
export function verifyWindowsSupervisorWriterFenceResponse(input: {
  readonly expectedRequest: WindowsSupervisorWriterFenceRequest;
  readonly response: unknown;
  readonly trustedAuthorities: readonly WindowsSupervisorWriterFenceTrustedAuthority[];
}): WindowsSupervisorWriterFenceVerification {
  try {
    validateRequest(input.expectedRequest);
    if (!isRecord(input.response)) return invalid("response_shape_invalid");
    if (input.response.decision === "FENCING_INCOMPLETE") {
      if (
        !hasExactKeys(input.response, ["decision", "reasonCode"]) ||
        typeof input.response.reasonCode !== "string" ||
        !/^[a-z0-9][a-z0-9._:-]{0,127}$/.test(input.response.reasonCode)
      ) {
        return invalid("refusal_shape_invalid");
      }
      return invalid(input.response.reasonCode);
    }
    if (
      input.response.decision !== "FENCED_COMPLETE" ||
      !hasExactKeys(input.response, ["decision", "attestation"])
    ) {
      return invalid("response_decision_invalid");
    }

    const attestation = input.response.attestation;
    if (
      !isRecord(attestation) ||
      !hasExactKeys(attestation, ["payload", "signatureBase64"])
    ) {
      return invalid("attestation_shape_invalid");
    }
    validateAttestationPayload(attestation.payload);
    const payload = attestation.payload;
    if (
      serializeWindowsSupervisorWriterFenceRequest(payload.request) !==
      serializeWindowsSupervisorWriterFenceRequest(input.expectedRequest)
    ) {
      return invalid("request_binding_mismatch");
    }
    if (
      payload.requestSha256 !==
      sha256WindowsSupervisorWriterFenceRequest(input.expectedRequest)
    ) {
      return invalid("request_digest_mismatch");
    }

    const matchingAuthorities = input.trustedAuthorities.filter(
      (candidate) =>
        candidate.authorityId === payload.authorityId &&
        candidate.keyId === payload.keyId,
    );
    if (matchingAuthorities.length === 0)
      return invalid("authority_not_trusted");
    if (matchingAuthorities.length !== 1) return invalid("authority_ambiguous");
    const authority = matchingAuthorities[0];

    if (!isSha256(authority.publicKeySha256)) {
      return invalid("authority_fingerprint_invalid");
    }
    const publicKey = createPublicKey(authority.publicKeyPem);
    if (publicKey.asymmetricKeyType !== "ed25519") {
      return invalid("authority_key_type_invalid");
    }
    if (publicKeyFingerprint(publicKey) !== authority.publicKeySha256) {
      return invalid("authority_fingerprint_mismatch");
    }
    const signatureBase64 = attestation.signatureBase64;
    if (
      typeof signatureBase64 !== "string" ||
      !SIGNATURE_PATTERN.test(signatureBase64) ||
      Buffer.from(signatureBase64, "base64").toString("base64") !==
        signatureBase64
    ) {
      return invalid("signature_encoding_invalid");
    }
    const signature = Buffer.from(signatureBase64, "base64");
    const canonicalPayload =
      serializeWindowsSupervisorWriterFenceAttestation(payload);
    if (
      signature.length !== 64 ||
      !verifySignature(
        null,
        Buffer.from(canonicalPayload, "utf8"),
        publicKey,
        signature,
      )
    ) {
      return invalid("signature_invalid");
    }
    const verifiedPayload = JSON.parse(
      canonicalPayload,
    ) as WindowsSupervisorWriterFenceAttestationPayload;
    const freezeJson = <T>(value: T): T => {
      if (value && typeof value === "object" && !Object.isFrozen(value)) {
        for (const child of Object.values(value as Record<string, unknown>)) {
          freezeJson(child);
        }
        Object.freeze(value);
      }
      return value;
    };
    const verifiedAttestation = Object.freeze({
      payload: freezeJson(verifiedPayload),
      signatureBase64,
    });
    return {
      valid: true,
      decision: "FENCED_COMPLETE",
      attestation: verifiedAttestation,
    };
  } catch {
    return invalid("attestation_validation_failed");
  }
}
