import { describe, expect, it } from "vitest";

import {
  bootCommunication,
} from "../bootCommunication";

import {
  queryBus,
} from "../../../communication";

import type {
  CouncilAuthorizedDecisionInvocationResponse,
} from "../../../council/work/CouncilAuthorizedDecisionInvocation";

import type {
  CouncilDecisionContext,
} from "../../../council/work/CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

describe(
  "bootCommunication Council Decision Authorization integration",
  () => {

    it(
      "carries an explicit Council decision request through authorization into an authorized handoff",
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
          await queryBus.executeAsync<CouncilAuthorizedDecisionInvocationResponse>(
            {
              name:
                "AUTHORIZE_COUNCIL_DECISION",

              payload: {
                requester:
                  "COUNCIL-INTEGRATION-TEST",

                question:
                  "Can the explicit Council decision request pass authorization and reach the authorized handoff boundary?",

                reason:
                  "Explicit Council authorization integration test.",

                decisionContext,

                evidenceAuthority,

                securityContext:
                  createTestSecurityContext(),
              },
            },
          );

        expect(result)
          .toBeDefined();

        expect(result.authorization.state)
          .toBe("AUTHORIZED");

        expect(result.authorization.authorized)
          .toBe(true);

        expect(result.handoff)
          .not
          .toBeNull();

        expect(result.handoff?.kind)
          .toBe(
            "COUNCIL_AUTHORIZED_DECISION_HANDOFF",
          );

        expect(
          result.handoff?.decisionRequest,
        )
          .toEqual({
            requester:
              "COUNCIL-INTEGRATION-TEST",

            question:
              "Can the explicit Council decision request pass authorization and reach the authorized handoff boundary?",

            reason:
              "Explicit Council authorization integration test.",
          });

        expect(
          result.handoff?.decisionContext,
        )
          .toBe(decisionContext);

        expect(
          result.handoff?.evidenceAuthority,
        )
          .toBe(evidenceAuthority);

        expect(
          result.handoff?.authorization.authorized,
        )
          .toBe(true);

        expect(result.handoff)
          .not
          .toHaveProperty("status");

        expect(result.handoff)
          .not
          .toHaveProperty("command");

        expect(result.handoff)
          .not
          .toHaveProperty("executionId");

      },
    );

  },
);
