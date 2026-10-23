import { describe, expect, it } from "vitest";

import {
  bootCommunication,
} from "../bootCommunication";

import {
  queryBus,
} from "../../../communication";

import type {
  CouncilDecisionRequestFormationResult,
} from "../../../council/work/CouncilDecisionRequestFormationContract";

import type {
  CouncilDecisionContext,
} from "../../../council/work/CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

describe(
  "bootCommunication Council Decision Request integration",
  () => {

    it(
      "exposes explicit Council Decision Request formation through the production QueryBus",
      async () => {

        await bootCommunication();

        const decisionContext =
          {
            kind:
              "COUNCIL_DECISION_CONTEXT",

            evidence:
              {} as CouncilDecisionContext["evidence"],

            realityInspection:
              null,

            realityInspectionAvailable:
              false,

            decisionReady:
              true,

            createdAt:
              new Date().toISOString(),
          } as CouncilDecisionContext;

        const evidenceAuthority =
          {
            state:
              "AUTHORITATIVE",

            authoritative:
              true,

            complete:
              true,

            available:
              true,

            reasons: [
              "BICANH_EVIDENCE_AUTHORITATIVE",
            ],
          } as CouncilEvidenceAuthorityEvaluation;

        const result =
          await queryBus.executeAsync<CouncilDecisionRequestFormationResult>(
            {
              name:
                "REQUEST_COUNCIL_DECISION",

              payload: {
                requester:
                  "COUNCIL-INTEGRATION-TEST",

                question:
                  "Can Council form an explicit decision request from the completed decision context?",

                reason:
                  "Explicit Council decision request formation integration test.",

                decisionContext,

                evidenceAuthority,
              },
            },
          );

        expect(result)
          .toBeDefined();

        expect(result.request)
          .toEqual({
            requester:
              "COUNCIL-INTEGRATION-TEST",

            question:
              "Can Council form an explicit decision request from the completed decision context?",

            reason:
              "Explicit Council decision request formation integration test.",
          });

        expect(result.decisionContext)
          .toBe(decisionContext);

        expect(result.evidenceAuthority)
          .toBe(evidenceAuthority);

        expect(result.request)
          .not
          .toHaveProperty("decisionReady");

        expect(result.request)
          .not
          .toHaveProperty("evidence");

        expect(result.request)
          .not
          .toHaveProperty("realityInspection");

        expect(result.request)
          .not
          .toHaveProperty("status");

        expect(result.request)
          .not
          .toHaveProperty("command");

        expect(result.request)
          .not
          .toHaveProperty("executionId");

        expect(result)
          .not
          .toHaveProperty("authorization");

        expect(result)
          .not
          .toHaveProperty("handoff");

      },
    );

  },
);
