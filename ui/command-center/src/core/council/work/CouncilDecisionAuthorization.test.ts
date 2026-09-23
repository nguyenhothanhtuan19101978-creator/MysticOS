import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilDecisionAuthorization,
} from "./CouncilDecisionAuthorization";

import type {
  CouncilDecisionAuthorizationRequest,
} from "./CouncilDecisionAuthorizationContract";

import {
  createCouncilConsultationTestSecurityContext,
} from "../../bicanh/consultation/channel/__tests__/CouncilConsultationSecurityTestContext";


const createRequest =
  (
    overrides:
      Partial<CouncilDecisionAuthorizationRequest> =
        {},
  ):
    CouncilDecisionAuthorizationRequest => ({

      decisionRequest: {

        requester:
          "COUNCIL",

        question:
          "C� du?c ph�p ghi nh?n quy?t d?nh Council kh�ng?",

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
            "C� du?c ph�p ghi nh?n quy?t d?nh Council kh�ng?",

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
  "MCK-BI-CANH-CONSULTATION-021 � Council Decision Authorization",
  () => {


    it(
      "blocks when decisionReady is true but explicit decision request is missing",
      () => {

        const authorization =
          new CouncilDecisionAuthorization();

        const request =
          createRequest();

        const result =
          authorization.authorize({

            ...request,

            decisionRequest:
              undefined as never,

          });

        expect(
          result.state,
        ).toBe(
          "BLOCKED",
        );

        expect(
          result.authorized,
        ).toBe(
          false,
        );

      },
    );


    it(
      "blocks when decision context is not decision-ready",
      () => {

        const authorization =
          new CouncilDecisionAuthorization();

        const request =
          createRequest({

            decisionContext: {

              ...createRequest()
                .decisionContext,

              decisionReady:
                false,

            },

          });

        const result =
          authorization.authorize(
            request,
          );

        expect(
          result.state,
        ).toBe(
          "BLOCKED",
        );

        expect(
          result.authorized,
        ).toBe(
          false,
        );

      },
    );


    it(
      "blocks when evidence authority is incomplete",
      () => {

        const authorization =
          new CouncilDecisionAuthorization();

        const request =
          createRequest({

            evidenceAuthority: {

              state:
                "INCOMPLETE",

              authoritative:
                false,

              complete:
                false,

              available:
                true,

              reasons:
                [
                  "BICANH_FILE_EVIDENCE_UNAVAILABLE",
                ],

            },

          });

        const result =
          authorization.authorize(
            request,
          );

        expect(
          result.state,
        ).toBe(
          "BLOCKED",
        );

        expect(
          result.authorized,
        ).toBe(
          false,
        );

      },
    );


    it(
      "blocks when security context integrity fails",
      () => {

        const authorization =
          new CouncilDecisionAuthorization();

        const securityContext =
          createCouncilConsultationTestSecurityContext();

        const request =
          createRequest({

            securityContext: {

              ...securityContext,

              status:
                "REVOKED",

            },

          });

        const result =
          authorization.authorize(
            request,
          );

        expect(
          result.state,
        ).toBe(
          "BLOCKED",
        );

        expect(
          result.authorized,
        ).toBe(
          false,
        );

      },
    );


    it(
      "authorizes an explicit decision when all canonical conditions pass",
      () => {

        const authorization =
          new CouncilDecisionAuthorization();

        const result =
          authorization.authorize(
            createRequest(),
          );

        expect(
          result.state,
        ).toBe(
          "AUTHORIZED",
        );

        expect(
          result.authorized,
        ).toBe(
          true,
        );

      },
    );


    it(
      "does not accept caller-provided authorization as a bypass",
      () => {

        const authorization =
          new CouncilDecisionAuthorization();

        const request =
          createRequest({

            decisionContext: {

              ...createRequest()
                .decisionContext,

              decisionReady:
                false,

            },

          });

        const result =
          authorization.authorize(
            request,
          );

        expect(
          result.authorized,
        ).toBe(
          false,
        );

        expect(
          result.state,
        ).toBe(
          "BLOCKED",
        );

      },
    );


  },
);
