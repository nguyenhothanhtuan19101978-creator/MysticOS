import type { CouncilAuthorizedDecisionHandoff } from "./CouncilAuthorizedDecisionHandoffContract";

import type {
  CouncilDecisionHandoffConsumption,
  CouncilDecisionHandoffConsumer as CouncilDecisionHandoffConsumerContract,
} from "./CouncilDecisionHandoffConsumerContract";

const EVIDENCE_ELEMENT_KINDS = [
  "heading",
  "paragraph",
  "button",
  "link",
  "input",
  "status",
  "other",
] as const;

const EVIDENCE_ASSESSMENTS = ["OBSERVED", "PARTIAL", "UNAVAILABLE"] as const;

const EVIDENCE_SEVERITIES = ["INFO", "WARNING", "CRITICAL"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => typeof item === "string")
  );
}

function isValidTimestamp(value: unknown): value is string {
  return isNonEmptyString(value) && Number.isFinite(Date.parse(value));
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isEvidenceSnapshot(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  const source = value.source;
  const counts = value.counts;
  const elements = value.elements;

  if (
    !isValidTimestamp(value.capturedAt) ||
    !isRecord(source) ||
    !isNonEmptyString(source.url) ||
    typeof source.title !== "string" ||
    typeof source.route !== "string" ||
    typeof value.visibleText !== "string" ||
    !isStringArray(value.headings) ||
    !isRecord(counts) ||
    !isNonNegativeInteger(counts.headings) ||
    !isNonNegativeInteger(counts.interactive) ||
    !isNonNegativeInteger(counts.totalElements) ||
    !Array.isArray(elements)
  ) {
    return false;
  }

  if (
    counts.headings !== value.headings.length ||
    counts.totalElements !== elements.length
  ) {
    return false;
  }

  return elements.every((element: unknown) => {
    if (!isRecord(element)) {
      return false;
    }

    if (
      typeof element.kind !== "string" ||
      !(EVIDENCE_ELEMENT_KINDS as readonly string[]).includes(element.kind) ||
      typeof element.text !== "string"
    ) {
      return false;
    }

    return (
      (element.selector === undefined ||
        typeof element.selector === "string") &&
      (element.role === undefined || typeof element.role === "string") &&
      (element.accessibleName === undefined ||
        typeof element.accessibleName === "string")
    );
  });
}

function isEvidenceDecisionContext(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  const diagnostics = value.realityDiagnostics;

  if (
    value.kind !== "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT" ||
    !isNonEmptyString(value.requester) ||
    !isNonEmptyString(value.workId) ||
    !isNonEmptyString(value.objective) ||
    !isNonEmptyString(value.checkpoint) ||
    !isNonEmptyString(value.resource) ||
    typeof value.assessment !== "string" ||
    !(EVIDENCE_ASSESSMENTS as readonly string[]).includes(value.assessment) ||
    typeof value.severity !== "string" ||
    !(EVIDENCE_SEVERITIES as readonly string[]).includes(value.severity) ||
    !isNonEmptyString(value.question) ||
    typeof value.decisionReady !== "boolean" ||
    !isRecord(diagnostics) ||
    typeof diagnostics.runtimeRendering !== "boolean" ||
    typeof diagnostics.runtimeOnline !== "boolean" ||
    !isStringArray(diagnostics.runtimeHealthErrors) ||
    !isStringArray(diagnostics.runtimeHealthWarnings) ||
    !isEvidenceSnapshot(value.dashboardSnapshot) ||
    !(
      value.fileEvidenceContent === null ||
      typeof value.fileEvidenceContent === "string"
    ) ||
    !isValidTimestamp(value.createdAt)
  ) {
    return false;
  }

  // A ready evidence context must represent an observed assessment.
  return (
    value.decisionReady === true &&
    value.assessment === "OBSERVED" &&
    value.severity === "INFO"
  );
}

export class CouncilDecisionHandoffConsumer implements CouncilDecisionHandoffConsumerContract {
  consume(
    handoff: CouncilAuthorizedDecisionHandoff,
  ): CouncilDecisionHandoffConsumption {
    if (!isRecord(handoff)) {
      throw new Error(
        "Council decision handoff consumer requires handoff object",
      );
    }

    if (handoff.kind !== "COUNCIL_AUTHORIZED_DECISION_HANDOFF") {
      throw new Error(
        "Council decision handoff consumer requires valid handoff kind",
      );
    }

    const authorization = handoff.authorization;

    if (
      !isRecord(authorization) ||
      authorization.state !== "AUTHORIZED" ||
      authorization.authorized !== true ||
      !isNonEmptyString(authorization.reason)
    ) {
      throw new Error(
        "Council decision handoff consumer requires authorized handoff",
      );
    }

    const decisionRequest = handoff.decisionRequest;

    if (!isRecord(decisionRequest)) {
      throw new Error(
        "Council decision handoff consumer requires decision request",
      );
    }

    if (
      !isNonEmptyString(decisionRequest.requester) ||
      !isNonEmptyString(decisionRequest.question) ||
      !isNonEmptyString(decisionRequest.reason)
    ) {
      throw new Error(
        "Council decision handoff consumer requires complete decision request",
      );
    }

    const decisionContext = handoff.decisionContext;

    if (
      !isRecord(decisionContext) ||
      decisionContext.kind !== "COUNCIL_DECISION_CONTEXT" ||
      !isEvidenceDecisionContext(decisionContext.evidence) ||
      decisionContext.decisionReady !== true ||
      decisionContext.evidence.decisionReady !== true ||
      typeof decisionContext.realityInspectionAvailable !== "boolean" ||
      !(
        decisionContext.realityInspection === null ||
        isRecord(decisionContext.realityInspection)
      ) ||
      !isValidTimestamp(decisionContext.createdAt)
    ) {
      throw new Error(
        "Council decision handoff consumer requires ready decision context",
      );
    }

    const evidenceAuthority = handoff.evidenceAuthority;

    if (
      !isRecord(evidenceAuthority) ||
      evidenceAuthority.state !== "AUTHORITATIVE" ||
      evidenceAuthority.authoritative !== true ||
      evidenceAuthority.complete !== true ||
      evidenceAuthority.available !== true ||
      !Array.isArray(evidenceAuthority.reasons) ||
      !evidenceAuthority.reasons.every(isNonEmptyString)
    ) {
      throw new Error(
        "Council decision handoff consumer requires complete authoritative evidence",
      );
    }

    if (!isValidTimestamp(handoff.handedOffAt)) {
      throw new Error(
        "Council decision handoff consumer requires valid handoff timestamp",
      );
    }

    return {
      kind: "COUNCIL_DECISION_HANDOFF_CONSUMPTION",
      handoff,
      consumedAt: new Date().toISOString(),
    };
  }
}

export const councilDecisionHandoffConsumer =
  new CouncilDecisionHandoffConsumer();
