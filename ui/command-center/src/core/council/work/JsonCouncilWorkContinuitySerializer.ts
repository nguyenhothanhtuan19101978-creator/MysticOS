import type {
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  SecurityCapability,
  SecurityContext,
} from "../../security/context/SecurityContextTypes";

import type {
  IdentityContext,
} from "../../security/identity/IdentityTypes";

import type {
  CouncilWorkContinuityRecord,
} from "./CouncilWorkContinuityContract";

import type {
  CouncilWorkContinuitySerializer,
} from "./CouncilWorkContinuitySerializerContract";

const SECURITY_CAPABILITIES: readonly SecurityCapability[] = [
  "IDENTITY_READ",
  "MEMORY_READ",
  "EVIDENCE_READ",
  "KNOWLEDGE_READ",
  "COMMAND_EXECUTE",
  "MACHINE_INTERVENTION",
];

const IDENTITY_TYPES = [
  "FOUNDER",
  "COUNCIL",
  "AGENT",
  "SERVICE",
  "EXTERNAL",
] as const;

const AUTHENTICATION_STATUSES = [
  "AUTHENTICATED",
  "UNAUTHENTICATED",
  "EXPIRED",
  "REVOKED",
] as const;

const SECURITY_CONTEXT_STATUSES = [
  "VALID",
  "INVALID",
  "REVOKED",
  "EXPIRED",
] as const;

const SESSION_STATUSES = [
  "ACTIVE",
  "INACTIVE",
  "REVOKED",
  "EXPIRED",
] as const;

function isPlainRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isFiniteNumber(
  value: unknown,
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

function isIdentityContext(
  value: unknown,
): value is IdentityContext {
  if (!isPlainRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    IDENTITY_TYPES.includes(
      value.type as (typeof IDENTITY_TYPES)[number],
    ) &&
    typeof value.name === "string" &&
    typeof value.source === "string" &&
    typeof value.verified === "boolean" &&
    isFiniteNumber(value.createdAt)
  );
}

function isSecurityContext(
  value: unknown,
): value is SecurityContext {
  if (!isPlainRecord(value)) {
    return false;
  }

  if (
    typeof value.contextId !== "string" ||
    !isFiniteNumber(value.createdAt) ||
    !isFiniteNumber(value.updatedAt) ||
    !SECURITY_CONTEXT_STATUSES.includes(
      value.status as (typeof SECURITY_CONTEXT_STATUSES)[number],
    )
  ) {
    return false;
  }

  if (
    value.identity !== null &&
    !isIdentityContext(value.identity)
  ) {
    return false;
  }

  if (!isPlainRecord(value.authentication)) {
    return false;
  }

  if (
    !AUTHENTICATION_STATUSES.includes(
      value.authentication.status as
        (typeof AUTHENTICATION_STATUSES)[number],
    ) ||
    typeof value.authentication.provider !== "string" ||
    !(
      value.authentication.authenticatedAt === null ||
      isFiniteNumber(value.authentication.authenticatedAt)
    )
  ) {
    return false;
  }

  if (!isPlainRecord(value.session)) {
    return false;
  }

  if (
    !(
      value.session.sessionId === null ||
      typeof value.session.sessionId === "string"
    ) ||
    !SESSION_STATUSES.includes(
      value.session.status as
        (typeof SESSION_STATUSES)[number],
    ) ||
    !(
      value.session.createdAt === null ||
      isFiniteNumber(value.session.createdAt)
    ) ||
    !(
      value.session.lastActiveAt === null ||
      isFiniteNumber(value.session.lastActiveAt)
    )
  ) {
    return false;
  }

  if (!isPlainRecord(value.authorization)) {
    return false;
  }

  if (
    !Array.isArray(value.authorization.capabilities) ||
    !value.authorization.capabilities.every(
      (capability) =>
        typeof capability === "string" &&
        SECURITY_CAPABILITIES.includes(
          capability as SecurityCapability,
        ),
    )
  ) {
    return false;
  }

  if (!isPlainRecord(value.evidence)) {
    return false;
  }

  return (
    (
      value.evidence.verificationId === null ||
      typeof value.evidence.verificationId === "string"
    ) &&
    Array.isArray(value.evidence.evidenceIds) &&
    value.evidence.evidenceIds.every(
      (evidenceId) => typeof evidenceId === "string",
    )
  );
}

function isCouncilDailyWorkRequest(
  value: unknown,
): value is CouncilDailyWorkRequest {
  if (!isPlainRecord(value)) {
    return false;
  }

  return (
    typeof value.requester === "string" &&
    typeof value.workId === "string" &&
    typeof value.objective === "string" &&
    typeof value.question === "string" &&
    typeof value.checkpoint === "string" &&
    (
      value.resource === undefined ||
      typeof value.resource === "string"
    ) &&
    isSecurityContext(value.securityContext) &&
    (
      value.realityInspection === undefined ||
      value.realityInspection === null ||
      isPlainRecord(value.realityInspection)
    )
  );
}

function isCouncilWorkContinuityRecord(
  value: unknown,
): value is CouncilWorkContinuityRecord {
  if (!isPlainRecord(value)) {
    return false;
  }

  return (
    typeof value.workId === "string" &&
    isCouncilDailyWorkRequest(value.request) &&
    typeof value.updatedAt === "string" &&
    !Number.isNaN(Date.parse(value.updatedAt))
  );
}

export class JsonCouncilWorkContinuitySerializer
  implements CouncilWorkContinuitySerializer
{
  serialize(
    record: CouncilWorkContinuityRecord,
  ): string {
    if (!isCouncilWorkContinuityRecord(record)) {
      throw new Error(
        "COUNCIL_WORK_CONTINUITY_INVALID_RECORD",
      );
    }

    return JSON.stringify(
      record,
      null,
      2,
    );
  }

  deserialize(
    serialized: string,
  ): CouncilWorkContinuityRecord {
    let parsed: unknown;

    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error(
        "COUNCIL_WORK_CONTINUITY_MALFORMED_JSON",
      );
    }

    if (!isCouncilWorkContinuityRecord(parsed)) {
      throw new Error(
        "COUNCIL_WORK_CONTINUITY_INCOMPATIBLE_RECORD",
      );
    }

    return {
      workId: parsed.workId,
      request: parsed.request,
      updatedAt: parsed.updatedAt,
    };
  }
}
