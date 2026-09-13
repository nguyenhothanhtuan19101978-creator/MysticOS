import { describe, expect, it } from "vitest";

import { RecommendationRunner } from "./RecommendationRunner";

import type {
  CouncilWorkResult,
} from "../../../src/core/council/work/CouncilWorkContract";

import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../../../src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextContract";

import type {
  SecurityContext,
} from "../../../src/core/security/context/SecurityContextTypes";


const securityContext: SecurityContext = {
  contextId: "RECOMMENDATION-RED-CONTEXT",

  identity: null,

  authentication: {
    status: "AUTHENTICATED",
    provider: "TEST",
    authenticatedAt: Date.now(),
  },

  session: {
    sessionId: "RECOMMENDATION-RED-SESSION",
    status: "ACTIVE",
    createdAt: Date.now(),
    lastActiveAt: Date.now(),
  },

  authorization: {
    capabilities: [
      "EVIDENCE_READ",
    ],
  },

  evidence: {
    verificationId: "RECOMMENDATION-RED-VERIFICATION",
    evidenceIds: [
      "RECOMMENDATION-RED-EVIDENCE",
    ],
  },

  status: "VALID",

  createdAt: Date.now(),
  updatedAt: Date.now(),
};


function createCouncilWorkResult(
  evidence: Partial<CouncilBicanhEvidenceDecisionContext>,
): CouncilWorkResult {

  const canonicalEvidence:
    CouncilBicanhEvidenceDecisionContext = {

    kind:
      "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

    requester:
      "COUNCIL-RECOMMENDATION-TEST",

    workId:
      "RECOMMENDATION-WORK-001",

    objective:
      "Assess current Council system health.",

    checkpoint:
      "RECOMMENDATION-TEST-001",

    assessment:
      "OBSERVED",

    severity:
      "INFO",

    question:
      "Assess current Council system health.",

    decisionReady:
      true,

    realityDiagnostics:
      {} as any,

    dashboardSnapshot:
      null,

    fileEvidenceContent:
      "CANONICAL_COUNCIL_EVIDENCE_001",

    createdAt:
      new Date().toISOString(),

    ...evidence,
  };


  return {

    kind:
      "COUNCIL_WORK",

    workId:
      "RECOMMENDATION-WORK-001",

    status:
      "COMPLETED",

    iterations: [],

    finalResponse: {

      kind:
        "COUNCIL_DAILY_WORK",

      workId:
        "RECOMMENDATION-WORK-001",

      objective:
        "Assess current Council system health.",

      checkpoint:
        "RECOMMENDATION-TEST-001",

      capturedAt:
        new Date().toISOString(),

      authority:
        {} as any,

      decisionContext: {

        kind:
          "COUNCIL_DECISION_CONTEXT",

        evidence:
          canonicalEvidence,

        realityInspection:
          null,

        realityInspectionAvailable:
          false,

        decisionReady:
          canonicalEvidence.decisionReady,

        createdAt:
          new Date().toISOString(),

      },

      reality: {

        assessment:
          canonicalEvidence.assessment,

        severity:
          canonicalEvidence.severity,

        decisionReady:
          canonicalEvidence.decisionReady,

        evidenceAvailable:
          canonicalEvidence.assessment !== "UNAVAILABLE",

        inspection:
          null,

      },

      changes: {
        items: [],
      },

      decisions: {
        items: [],
      },

      risks: {
        items: [],
      },

      nextWork: [],

      evidenceContent:
        null,

      evidenceSnapshot:
        null,

      fileEvidenceContent:
        canonicalEvidence.fileEvidenceContent ?? "",

      evidenceAvailable:
        canonicalEvidence.assessment !== "UNAVAILABLE",

    },

  };

}


describe("RecommendationRunner", () => {

  it(
    "does not recommend intervention when canonical evidence is observed and decision-ready",
    async () => {

      const runner =
        new RecommendationRunner();

      const result =
        await runner.run(
          createCouncilWorkResult({
            assessment:
              "OBSERVED",

            severity:
              "INFO",

            decisionReady:
              true,
          }),
        );

      expect(result.evidence.source)
        .toBe("COUNCIL_WORK_DECISION_CONTEXT");

      expect(result.recommendations)
        .toHaveLength(0);

    },
  );


  it(
    "recommends additional evidence work when canonical evidence is partial",
    async () => {

      const runner =
        new RecommendationRunner();

      const result =
        await runner.run(
          createCouncilWorkResult({
            assessment:
              "PARTIAL",

            severity:
              "WARNING",

            decisionReady:
              false,
          }),
        );

      expect(result.recommendations)
        .toHaveLength(1);

      expect(result.recommendations[0])
        .toMatchObject({

          category:
            "EVIDENCE",

          priority:
            "MEDIUM",

          requiresFounderDecision:
            false,

        });

    },
  );


  it(
    "recommends evidence recovery when canonical evidence is unavailable",
    async () => {

      const runner =
        new RecommendationRunner();

      const result =
        await runner.run(
          createCouncilWorkResult({
            assessment:
              "UNAVAILABLE",

            severity:
              "WARNING",

            decisionReady:
              false,
          }),
        );

      expect(result.recommendations)
        .toHaveLength(1);

      expect(result.recommendations[0])
        .toMatchObject({

          category:
            "EVIDENCE",

          priority:
            "HIGH",

          requiresFounderDecision:
            false,

        });

    },
  );


  it(
    "requires Founder decision only when canonical evidence is critical",
    async () => {

      const runner =
        new RecommendationRunner();

      const result =
        await runner.run(
          createCouncilWorkResult({
            assessment:
              "OBSERVED",

            severity:
              "CRITICAL",

            decisionReady:
              false,
          }),
        );

      expect(result.recommendations)
        .toHaveLength(1);

      expect(result.recommendations[0])
        .toMatchObject({

          category:
            "SYSTEM",

          priority:
            "HIGH",

          requiresFounderDecision:
            true,

        });

    },
  );

});