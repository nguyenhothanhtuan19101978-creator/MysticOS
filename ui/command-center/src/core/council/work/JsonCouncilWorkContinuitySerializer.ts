import type {
  CouncilWorkContinuityRecord,
  CouncilWorkContinuityRequest,
} from "./CouncilWorkContinuityContract";

import type {
  CouncilWorkContinuitySerializer,
} from "./CouncilWorkContinuitySerializerContract";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isCouncilWorkContinuityRequest(
  value: unknown,
): value is CouncilWorkContinuityRequest {
  if (
    !isPlainRecord(value) ||
    Object.prototype.hasOwnProperty.call(value, "securityContext")
  ) {
    return false;
  }

  return (
    isNonEmptyString(value.requester) &&
    isNonEmptyString(value.workId) &&
    isNonEmptyString(value.objective) &&
    isNonEmptyString(value.question) &&
    isNonEmptyString(value.checkpoint) &&
    (value.resource === undefined || typeof value.resource === "string") &&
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
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.workId) &&
    isCouncilWorkContinuityRequest(value.request) &&
    value.request.workId === value.workId &&
    typeof value.updatedAt === "string" &&
    !Number.isNaN(Date.parse(value.updatedAt))
  );
}

export class JsonCouncilWorkContinuitySerializer
  implements CouncilWorkContinuitySerializer
{
  serialize(record: CouncilWorkContinuityRecord): string {
    if (!isCouncilWorkContinuityRecord(record)) {
      throw new Error("COUNCIL_WORK_CONTINUITY_INVALID_RECORD");
    }

    return JSON.stringify(
      {
        workId: record.workId,
        request: {
          requester: record.request.requester,
          workId: record.request.workId,
          objective: record.request.objective,
          question: record.request.question,
          checkpoint: record.request.checkpoint,
          resource: record.request.resource,
          realityInspection: record.request.realityInspection ?? null,
        },
        updatedAt: record.updatedAt,
      },
      null,
      2,
    );
  }

  deserialize(serialized: string): CouncilWorkContinuityRecord {
    let parsed: unknown;

    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error("COUNCIL_WORK_CONTINUITY_MALFORMED_JSON");
    }

    if (!isCouncilWorkContinuityRecord(parsed)) {
      throw new Error("COUNCIL_WORK_CONTINUITY_INCOMPATIBLE_RECORD");
    }

    return {
      workId: parsed.workId,
      request: parsed.request,
      updatedAt: parsed.updatedAt,
    };
  }
}
