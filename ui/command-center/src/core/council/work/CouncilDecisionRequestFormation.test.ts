import { describe, expect, it } from "vitest";

import {
  CouncilDecisionRequestFormation
} from "./CouncilDecisionRequestFormation";

import type {
  CouncilDecisionRequestFormationInput
} from "./CouncilDecisionRequestFormationContract";

import type {
  CouncilDecisionContext
} from "./CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

describe("CouncilDecisionRequestFormation", () => {
  const formation =
    new CouncilDecisionRequestFormation();

  const decisionContext =
    {
      kind: "COUNCIL_DECISION_CONTEXT",
      evidence: {} as CouncilDecisionContext["evidence"],
      realityInspection: null,
      realityInspectionAvailable: false,
      decisionReady: true,
      createdAt: new Date().toISOString()
    } as CouncilDecisionContext;

  const evidenceAuthority =
    {
      state: "AUTHORITATIVE",
      authoritative: true,
      complete: true,
      available: true,
      reasons: [
        "BICANH_EVIDENCE_AUTHORITATIVE"
      ]
    } as CouncilEvidenceAuthorityEvaluation;

  const validInput: CouncilDecisionRequestFormationInput = {
    requester: "COUNCIL",
    question: "Explicit Council decision request",
    reason: "Explicit decision requested by Council",
    decisionContext,
    evidenceAuthority
  };

  it("forms an explicit CouncilDecisionRequest", () => {
    const result =
      formation.form(validInput);

    expect(result.request).toEqual({
      requester: "COUNCIL",
      question: "Explicit Council decision request",
      reason: "Explicit decision requested by Council"
    });

    expect(result.decisionContext).toBe(decisionContext);
    expect(result.evidenceAuthority).toBe(evidenceAuthority);
  });

  it("rejects missing requester", () => {
    expect(() =>
      formation.form({
        ...validInput,
        requester: ""
      })
    ).toThrow(
      "Council decision request formation requires requester"
    );
  });

  it("rejects missing question", () => {
    expect(() =>
      formation.form({
        ...validInput,
        question: ""
      })
    ).toThrow(
      "Council decision request formation requires question"
    );
  });

  it("rejects missing reason", () => {
    expect(() =>
      formation.form({
        ...validInput,
        reason: ""
      })
    ).toThrow(
      "Council decision request formation requires reason"
    );
  });

  it("rejects missing decision context", () => {
    expect(() =>
      formation.form({
        ...validInput,
        decisionContext: undefined as never
      })
    ).toThrow(
      "Council decision request formation requires decision context"
    );
  });

  it("rejects missing evidence authority", () => {
    expect(() =>
      formation.form({
        ...validInput,
        evidenceAuthority: undefined as never
      })
    ).toThrow(
      "Council decision request formation requires evidence authority"
    );
  });

  it("does not authorize or handoff", () => {
    const result =
      formation.form(validInput);

    expect(result).toHaveProperty("request");
    expect(result).not.toHaveProperty("authorization");
    expect(result).not.toHaveProperty("handoff");
  });

  it("does not manufacture decision request fields from decision context", () => {
    const result =
      formation.form(validInput);

    expect(result.request).toEqual({
      requester: "COUNCIL",
      question: "Explicit Council decision request",
      reason: "Explicit decision requested by Council"
    });

    expect(result.request).not.toHaveProperty("decisionReady");
    expect(result.request).not.toHaveProperty("evidence");
    expect(result.request).not.toHaveProperty("realityInspection");
    expect(result.request).not.toHaveProperty("status");
    expect(result.request).not.toHaveProperty("command");
    expect(result.request).not.toHaveProperty("executionId");
  });
});
