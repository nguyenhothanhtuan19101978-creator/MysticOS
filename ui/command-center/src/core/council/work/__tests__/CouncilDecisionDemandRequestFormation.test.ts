import { describe, expect, it } from "vitest";

import {
  councilDecisionDemandRequestFormation,
} from "../CouncilDecisionDemandRequestFormation";

import type {
  CouncilDecisionDemand,
} from "../CouncilDecisionDemandContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract";

describe(
  "CouncilDecisionDemandRequestFormation",
  () => {
    const demand: CouncilDecisionDemand = {
      demandId: "demand-001",
      requester: "FOUNDER",
      question: "Should Council approve the proposed action?",
      reason: "An explicit governance decision is required.",
    };

    const evidenceWork =
      {
        kind:
          "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",

        workId:
          "work-001",

        objective:
          "Prepare authoritative evidence for Council.",

        checkpoint:
          "checkpoint-001",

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
              "work-001",

            objective:
              "Prepare authoritative evidence for Council.",

            checkpoint:
              "checkpoint-001",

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
              "work-001",

            objective:
              "Prepare authoritative evidence for Council.",

            checkpoint:
              "checkpoint-001",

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
                  "work-001",

                objective:
                  "Prepare authoritative evidence for Council.",

                checkpoint:
                  "checkpoint-001",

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

    it(
      "forms a Council decision request from explicit demand and existing evidence authority",
      () => {
        const result =
          councilDecisionDemandRequestFormation.form({
            demand,
            evidenceWork,
          });

        expect(
          result.request
        ).toEqual({
          requester:
            "FOUNDER",

          question:
            "Should Council approve the proposed action?",

          reason:
            "An explicit governance decision is required.",
        });

        expect(
          result.evidenceAuthority.authoritative,
        ).toBe(true);

        expect(
          result.evidenceAuthority.complete,
        ).toBe(true);

        expect(
          result.decisionContext.decisionReady,
        ).toBe(true);
      },
    );

    it(
      "rejects a demand whose question does not match the existing evidence context",
      () => {
        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand: {
              ...demand,
              question:
                "Should Council approve a different action?",
            },

            evidenceWork,
          }),
        ).toThrow(
          "Council decision demand question does not match evidence context question",
        );
      },
    );

    it(
      "rejects a demand whose requester does not match the existing evidence context",
      () => {
        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand: {
              ...demand,
              requester:
                "ANOTHER_REQUESTER",
            },

            evidenceWork,
          }),
        ).toThrow(
          "Council decision demand requester does not match evidence context requester",
        );
      },
    );

    it(
      "rejects evidence work that is not decision-ready",
      () => {
        const notReady = {
          ...evidenceWork,
          decisionReady: false,
        } as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand,
            evidenceWork: notReady,
          }),
        ).toThrow(
          "Council decision demand request formation requires decision-ready evidence work",
        );
      },
    );

    it(
      "rejects unavailable evidence",
      () => {
        const unavailable = {
          ...evidenceWork,
          evidenceAvailable: false,
        } as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand,
            evidenceWork: unavailable,
          }),
        ).toThrow(
          "Council decision demand request formation requires available evidence",
        );
      },
    );

    it(
      "rejects conflicting decision readiness between evidence work and context",
      () => {
        const conflicting = {
          ...evidenceWork,
          decisionReady: true,
          decisionContext: {
            ...evidenceWork.decisionContext,
            decisionReady: false,
          },
        } as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand,
            evidenceWork: conflicting,
          }),
        ).toThrow(
          "Council decision demand readiness does not match evidence decision context",
        );
      },
    );

    it(
      "rejects incomplete evidence authority",
      () => {
        const incompleteAuthority = {
          ...evidenceWork,
          authority: {
            ...evidenceWork.authority!,
            state: "INCOMPLETE",
            authoritative: false,
            complete: false,
            available: true,
          },
        } as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand,
            evidenceWork: incompleteAuthority,
          }),
        ).toThrow(
          "Council decision demand request formation requires authoritative evidence: INCOMPLETE",
        );
      },
    );

    it(
      "rejects authority marked authoritative but unavailable",
      () => {
        const unavailableAuthority = {
          ...evidenceWork,
          authority: {
            ...evidenceWork.authority!,
            state: "AUTHORITATIVE",
            authoritative: true,
            complete: true,
            available: false,
          },
        } as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand,
            evidenceWork: unavailableAuthority,
          }),
        ).toThrow(
          "Council decision demand request formation requires available evidence authority",
        );
      },
    );


    it(
      "does not infer authority from decision readiness",
      () => {
        const withoutAuthority = {
          ...evidenceWork,
          authority:
            undefined,
          decisionReady:
            true,
        } as unknown as CouncilBicanhAutonomousEvidenceWorkResponse;

        expect(() =>
          councilDecisionDemandRequestFormation.form({
            demand,
            evidenceWork:
              withoutAuthority,
          }),
        ).toThrow(
          "Council decision demand request formation requires evidence authority",
        );
      },
    );
  },
);
