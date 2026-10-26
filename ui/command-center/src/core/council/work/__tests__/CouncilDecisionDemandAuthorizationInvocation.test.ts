import { describe, expect, it } from "vitest";

import {
  councilDecisionDemandAuthorizationInvocation,
} from "../CouncilDecisionDemandAuthorizationInvocation";

import type {
  CouncilDecisionDemand,
} from "../CouncilDecisionDemandContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract";
import {
  createCouncilConsultationTestSecurityContext,
} from "../../../bicanh/consultation/channel/__tests__/CouncilConsultationSecurityTestContext";
const demand: CouncilDecisionDemand = {
  demandId: "demand-authorization-001",
  requester: "FOUNDER",
  question: "Should Council approve the proposed action?",
  reason: "An explicit governance decision is required.",
};

const evidenceWork =
  {
    kind:
      "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",

    workId:
      "work-authorization-001",

    objective:
      "Prepare authoritative evidence for Council.",

    checkpoint:
      "checkpoint-authorization-001",

    assessment:
      "SUFFICIENT",

    severity:
      "LOW",

    decisionReady:
      true,

    evidenceAvailable:
      true,

    authority:
      {
        state:
          "AUTHORITATIVE",

        authoritative:
          true,

        complete:
          true,

        available:
          true,

        reasons:
          [],
      },

    remembered:
      true,

    decisionContext:
      {
        kind:
          "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

        workId:
          "work-authorization-001",

        objective:
          "Prepare authoritative evidence for Council.",

        checkpoint:
          "checkpoint-authorization-001",

        question:
          "Should Council approve the proposed action?",

        assessment:
          "SUFFICIENT",

        severity:
          "LOW",

        decisionReady:
          true,

        dashboardSnapshot:
          null,

        codeEvidence:
          [],
      },

    workingMemoryEntry:
      {
        kind:
          "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",

        requester:
          "FOUNDER",

        workId:
          "work-authorization-001",

        objective:
          "Prepare authoritative evidence for Council.",

        checkpoint:
          "checkpoint-authorization-001",

        question:
          "Should Council approve the proposed action?",

        assessment:
          "SUFFICIENT",

        severity:
          "LOW",

        decisionReady:
          true,

        context:
          {
            kind:
              "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

            workId:
              "work-authorization-001",

            objective:
              "Prepare authoritative evidence for Council.",

            checkpoint:
              "checkpoint-authorization-001",

            question:
              "Should Council approve the proposed action?",

            assessment:
              "SUFFICIENT",

            severity:
              "LOW",

            decisionReady:
              true,

            dashboardSnapshot:
              null,

            codeEvidence:
              [],
          },

        rememberedAt:
          new Date().toISOString(),
      },

    evidenceContent:
      null,

    fileEvidenceContent:
      null,

    summary:
      "Authoritative evidence prepared.",

    lifecycle:
      {
        state:
          "COMPLETED",
      },

    createdAt:
      new Date().toISOString(),
  } as unknown as CouncilBicanhAutonomousEvidenceWorkResponse;

const validSecurityContext =
  createCouncilConsultationTestSecurityContext();

describe(
  "CouncilDecisionDemandAuthorizationInvocation",
  () => {

    it(
      "creates an authorized handoff from an explicit Council demand",
      () => {
        const result =
          councilDecisionDemandAuthorizationInvocation.invoke({
            demand,
            evidenceWork,
            securityContext:
              validSecurityContext,
          });

        expect(
          result.authorization.state,
        ).toBe("AUTHORIZED");

        expect(
          result.authorization.authorized,
        ).toBe(true);

        expect(
          result.handoff,
        ).not.toBeNull();

        expect(
          result.handoff?.decisionRequest.question,
        ).toBe(
          demand.question,
        );
      },
    );

    it(
      "does not create a handoff when authorization is blocked",
      () => {
        const result =
          councilDecisionDemandAuthorizationInvocation.invoke({
            demand,
            evidenceWork,
            securityContext:
              {
                ...validSecurityContext,
                status: "INVALID",
              } as unknown as Parameters<
                typeof councilDecisionDemandAuthorizationInvocation.invoke
              >[0]["securityContext"],
          });

        expect(
          result.authorization.state,
        ).toBe("BLOCKED");

        expect(
          result.authorization.authorized,
        ).toBe(false);

        expect(
          result.handoff,
        ).toBeNull();
      },
    );
      it(
      "rejects non-decision-ready evidence before authorization",
      () => {
        const notReady = {
          ...evidenceWork,
          decisionReady: false,
        } as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandAuthorizationInvocation.invoke({
            demand,
            evidenceWork: notReady,
            securityContext: validSecurityContext,
          }),
        ).toThrow(
          "Council decision demand request formation requires decision-ready evidence work",
        );
      },
    );

    it(
      "rejects unavailable evidence before authorization",
      () => {
        const unavailable = {
          ...evidenceWork,
          evidenceAvailable: false,
        } as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandAuthorizationInvocation.invoke({
            demand,
            evidenceWork: unavailable,
            securityContext: validSecurityContext,
          }),
        ).toThrow(
          "Council decision demand request formation requires available evidence",
        );
      },
    );
    it(
      "requires the explicit Council demand reason",
      () => {
        expect(() =>
          councilDecisionDemandAuthorizationInvocation.invoke({
            demand: {
              ...demand,
              reason: "",
            },

            evidenceWork,

            securityContext:
              validSecurityContext,
          }),
        ).toThrow(
          "Council decision request formation requires reason",
        );
      },
    );

  },
);
