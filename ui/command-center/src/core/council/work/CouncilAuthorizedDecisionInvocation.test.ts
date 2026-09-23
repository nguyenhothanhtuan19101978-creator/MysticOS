import {
  describe,
  expect,
  it,
} from "vitest";

import {
  councilAuthorizedDecisionInvocation,
} from "./CouncilAuthorizedDecisionInvocation";

import type {
  CouncilAuthorizedDecisionInvocationRequest,
} from "./CouncilAuthorizedDecisionInvocation";

import {
  createCouncilConsultationTestSecurityContext,
} from "../../bicanh/consultation/channel/__tests__/CouncilConsultationSecurityTestContext";


const createRequest =
  (
    overrides:
      Partial<CouncilAuthorizedDecisionInvocationRequest> =
        {},
  ):
    CouncilAuthorizedDecisionInvocationRequest => ({

      decisionRequest: {

        requester:
          "COUNCIL",

        question:
          "Cï¿½ du?c phï¿½p ghi nh?n quy?t d?nh Council khï¿½ng?",

        reason:
          "Explicit Council decision request",

      },

      decisionContext: {

        kind:
          "COUNCIL_DECISION_CONTEXT",

        evidence: {

          kind:
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

          requester:
            "COUNCIL",

          workId:
            "MCK-BI-CANH-CONSULTATION-021",

          objective:
            "Authorize explicit Council decision",

          checkpoint:
            "MCK-BI-CANH-CONSULTATION-021",

          resource:
            "MCK-BI-CANH-CONSULTATION-021",

          assessment:
            "OBSERVED",

          severity:
            "INFO",

          question:
            "Cï¿½ du?c phï¿½p ghi nh?n quy?t d?nh Council khï¿½ng?",

          decisionReady:
            true,

          realityDiagnostics:
            {} as never,

          dashboardSnapshot:
            null,

          fileEvidenceContent:
            "AUTHORITATIVE_EVIDENCE",

          createdAt:
            new Date().toISOString(),

        },

        realityInspection:
          null,

        realityInspectionAvailable:
          false,

        decisionReady:
          true,

        createdAt:
          new Date().toISOString(),

      },

      evidenceAuthority: {

        state:
          "AUTHORITATIVE",

        authoritative:
          true,

        complete:
          true,

        available:
          true,

        reasons:
          [
            "BICANH_EVIDENCE_AUTHORITATIVE",
          ],

      },

      securityContext:
        createCouncilConsultationTestSecurityContext(),

      ...overrides,

    });


describe(
  "MCK-017 — Council Authorized Decision Invocation",
  () => {


    it(
      "authorizes a complete decision context and creates an explicit handoff",
      () => {

        const response =
          councilAuthorizedDecisionInvocation.invoke(
            createRequest(),
          );


        expect(
          response.authorization.state,
        ).toBe(
          "AUTHORIZED",
        );

        expect(
          response.authorization.authorized,
        ).toBe(
          true,
        );


        expect(
          response.handoff,
        ).not.toBeNull();


        expect(
          response.handoff?.kind,
        ).toBe(
          "COUNCIL_AUTHORIZED_DECISION_HANDOFF",
        );


        expect(
          response.handoff?.decisionRequest.question,
        ).toBe(
          "Cï¿½ du?c phï¿½p ghi nh?n quy?t d?nh Council khï¿½ng?",
        );


        expect(
          response.handoff?.decisionContext.decisionReady,
        ).toBe(
          true,
        );


        expect(
          response.handoff?.evidenceAuthority.state,
        ).toBe(
          "AUTHORITATIVE",
        );


        expect(
          response.handoff?.authorization.authorized,
        ).toBe(
          true,
        );


        expect(
          response.handoff,
        ).not.toHaveProperty(
          "status",
        );

        expect(
          response.handoff,
        ).not.toHaveProperty(
          "command",
        );

        expect(
          response.handoff,
        ).not.toHaveProperty(
          "executionId",
        );

      },
    );


    it(
      "blocks an incomplete decision context before handoff",
      () => {

        const request =
          createRequest({

            decisionContext: {

              ...createRequest()
                .decisionContext,

              decisionReady:
                false,

            },

          });


        const response =
          councilAuthorizedDecisionInvocation.invoke(
            request,
          );


        expect(
          response.authorization.state,
        ).toBe(
          "BLOCKED",
        );

        expect(
          response.authorization.authorized,
        ).toBe(
          false,
        );

        expect(
          response.handoff,
        ).toBeNull();

      },
    );


    it(
      "re-evaluates authorization instead of accepting caller-supplied authorization",
      () => {

        const request =
          createRequest({

            decisionContext: {

              ...createRequest()
                .decisionContext,

              decisionReady:
                false,

            },

          });


        const response =
          councilAuthorizedDecisionInvocation.invoke(
            request,
          );


        expect(
          response.authorization.state,
        ).toBe(
          "BLOCKED",
        );

        expect(
          response.authorization.authorized,
        ).toBe(
          false,
        );

        expect(
          response.handoff,
        ).toBeNull();

      },
    );


  },
);
