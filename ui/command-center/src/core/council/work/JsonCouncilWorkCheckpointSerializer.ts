
import type {
  CouncilWorkCheckpoint,
  CouncilWorkCheckpointRequest,
  CouncilWorkCheckpointResult,
} from "./CouncilWorkCheckpointContract";

export interface CouncilWorkCheckpointSerializer {
  serialize(checkpoint: CouncilWorkCheckpoint): string;
  deserialize(serialized: string): CouncilWorkCheckpoint;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isTimestamp(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function isNextWork(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.reason) &&
    ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(
      String(value.priority),
    ) &&
    Array.isArray(value.evidenceBasis) &&
    value.evidenceBasis.every(
      (item: unknown) => typeof item === "string",
    ) &&
    typeof value.decisionRequired === "boolean"
  );
}

function isCheckpointRequest(
  value: unknown,
): value is CouncilWorkCheckpointRequest {
  if (
    !isRecord(value) ||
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
      value.realityInspection === null
    )
  );
}

function isCheckpointResult(
  value: unknown,
): value is CouncilWorkCheckpointResult {
  if (
    !isRecord(value) ||
    value.kind !== "COUNCIL_DAILY_WORK_CHECKPOINT_RESULT" ||
    !isNonEmptyString(value.checkpoint) ||
    !isTimestamp(value.capturedAt) ||
    !["OBSERVED", "PARTIAL", "UNAVAILABLE"].includes(
      String(value.assessment),
    ) ||
    !["INFO", "WARNING", "CRITICAL"].includes(String(value.severity)) ||
    typeof value.decisionReady !== "boolean" ||
    value.evidenceAvailable !== true ||
    !Array.isArray(value.nextWork) ||
    !value.nextWork.every(isNextWork) ||
    !Array.isArray(value.changes) ||
    !value.changes.every(
      (item: unknown) => typeof item === "string",
    ) ||
    !Array.isArray(value.decisions) ||
    !value.decisions.every(
      (item: unknown) => typeof item === "string",
    ) ||
    !Array.isArray(value.risks) ||
    !value.risks.every(
      (item: unknown) => typeof item === "string",
    ) ||
    !isRecord(value.authority) ||
    value.authority.authoritative !== true ||
    value.authority.complete !== true ||
    value.authority.available !== true ||
    value.authority.state !== "AUTHORITATIVE" ||
    !Array.isArray(value.authority.reasons) ||
    !value.authority.reasons.every(
      (reason: unknown) => typeof reason === "string",
    ) ||
    !value.authority.reasons.includes(
      "BICANH_EVIDENCE_AUTHORITATIVE",
    ) ||
    !isRecord(value.evidenceProvenance) ||
    value.evidenceProvenance.kind !==
      "COUNCIL_WORK_CHECKPOINT_EVIDENCE_PROVENANCE" ||
    !isNonEmptyString(value.evidenceProvenance.resource) ||
    !isNonEmptyString(value.evidenceProvenance.checkpoint) ||
    !isTimestamp(value.evidenceProvenance.capturedAt) ||
    !Array.isArray(value.evidenceProvenance.authorityReasons) ||
    !value.evidenceProvenance.authorityReasons.every(
      (reason: unknown) => typeof reason === "string",
    ) ||
    !value.evidenceProvenance.authorityReasons.includes(
      "BICANH_EVIDENCE_AUTHORITATIVE",
    )
  ) {
    return false;
  }

  return true;
}

function isCheckpoint(
  value: unknown,
): value is CouncilWorkCheckpoint {
  if (
    !isRecord(value) ||
    value.schemaVersion !== 1 ||
    !isNonEmptyString(value.rootWorkId) ||
    !isNonEmptyString(value.workId) ||
    ![
      "RUNNING",
      "CONTINUATION_PENDING",
      "COMPLETED",
      "BLOCKED",
    ].includes(String(value.phase)) ||
    !isCheckpointRequest(value.request) ||
    !isTimestamp(value.updatedAt)
  ) {
    return false;
  }

  const request = value.request;

  if (request.workId !== value.workId) {
    return false;
  }

  const rawResult: unknown = value.result;
  let result: CouncilWorkCheckpointResult | null;

  if (rawResult === null) {
    result = null;
  } else if (isCheckpointResult(rawResult)) {
    result = rawResult;
  } else {
    return false;
  }

  if (
    value.workId !== value.rootWorkId &&
    !value.workId.startsWith(`${value.rootWorkId}/`)
  ) {
    return false;
  }

  if (result !== null) {
    if (
      result.checkpoint !== request.checkpoint ||
      result.evidenceProvenance.checkpoint !== result.checkpoint ||
      result.capturedAt !== result.evidenceProvenance.capturedAt ||
      result.authority.reasons.length !==
        result.evidenceProvenance.authorityReasons.length ||
      !result.authority.reasons.every(
        (reason, index) =>
          reason === result.evidenceProvenance.authorityReasons[index],
      ) ||
      (
        request.resource !== undefined &&
        result.evidenceProvenance.resource !== request.resource
      )
    ) {
      return false;
    }
  }

  if (value.phase === "CONTINUATION_PENDING") {
    if (
      result === null ||
      result.authority.authoritative !== true ||
      result.authority.complete !== true ||
      result.authority.available !== true ||
      result.authority.state !== "AUTHORITATIVE" ||
      !result.authority.reasons.includes(
        "BICANH_EVIDENCE_AUTHORITATIVE",
      ) ||
      result.evidenceAvailable !== true ||
      result.nextWork.length === 0
    ) {
      return false;
    }
  }

  if (
    value.phase === "COMPLETED" &&
    (result === null || result.nextWork.length !== 0)
  ) {
    return false;
  }

  return true;
}

export class JsonCouncilWorkCheckpointSerializer
  implements CouncilWorkCheckpointSerializer
{
  serialize(checkpoint: CouncilWorkCheckpoint): string {
    if (!isCheckpoint(checkpoint)) {
      throw new Error("COUNCIL_WORK_CHECKPOINT_INVALID_RECORD");
    }

    // Serialize only the documented checkpoint contract, never extra runtime fields.
    return JSON.stringify(
      {
        schemaVersion: checkpoint.schemaVersion,
        rootWorkId: checkpoint.rootWorkId,
        workId: checkpoint.workId,
        phase: checkpoint.phase,
        request: {
          requester: checkpoint.request.requester,
          workId: checkpoint.request.workId,
          objective: checkpoint.request.objective,
          question: checkpoint.request.question,
          checkpoint: checkpoint.request.checkpoint,
          resource: checkpoint.request.resource,
          realityInspection: checkpoint.request.realityInspection ?? null,
        },
        result:
          checkpoint.result === null
            ? null
            : {
                kind: checkpoint.result.kind,
                checkpoint: checkpoint.result.checkpoint,
                capturedAt: checkpoint.result.capturedAt,
                assessment: checkpoint.result.assessment,
                severity: checkpoint.result.severity,
                decisionReady: checkpoint.result.decisionReady,
                evidenceAvailable: checkpoint.result.evidenceAvailable,
                authority: {
                  state: checkpoint.result.authority.state,
                  authoritative: checkpoint.result.authority.authoritative,
                  complete: checkpoint.result.authority.complete,
                  available: checkpoint.result.authority.available,
                  reasons: [...checkpoint.result.authority.reasons],
                },
                evidenceProvenance: {
                  kind: checkpoint.result.evidenceProvenance.kind,
                  resource: checkpoint.result.evidenceProvenance.resource,
                  checkpoint: checkpoint.result.evidenceProvenance.checkpoint,
                  capturedAt: checkpoint.result.evidenceProvenance.capturedAt,
                  authorityReasons: [
                    ...checkpoint.result.evidenceProvenance.authorityReasons,
                  ],
                },
                changes: [...checkpoint.result.changes],
                decisions: [...checkpoint.result.decisions],
                risks: [...checkpoint.result.risks],
                nextWork: checkpoint.result.nextWork.map((item) => ({
                  id: item.id,
                  title: item.title,
                  reason: item.reason,
                  priority: item.priority,
                  evidenceBasis: [...item.evidenceBasis],
                  decisionRequired: item.decisionRequired,
                })),
              },
        updatedAt: checkpoint.updatedAt,
      },
      null,
      2,
    );
  }

  deserialize(serialized: string): CouncilWorkCheckpoint {
    let parsed: unknown;

    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error("COUNCIL_WORK_CHECKPOINT_MALFORMED_JSON");
    }

    if (!isCheckpoint(parsed)) {
      throw new Error("COUNCIL_WORK_CHECKPOINT_INCOMPATIBLE_RECORD");
    }

    return {
      schemaVersion: 1,
      rootWorkId: parsed.rootWorkId,
      workId: parsed.workId,
      phase: parsed.phase,
      request: parsed.request,
      result: parsed.result,
      updatedAt: parsed.updatedAt,
    };
  }
}
