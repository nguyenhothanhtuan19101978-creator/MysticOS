import {
  describe,
  expect,
  it,
} from "vitest";

import {
  councilEvidenceRequestPlanner,
} from "../CouncilEvidenceRequestPlanner";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

describe(
  "MCK-BI-CANH-CONSULTATION-017 — Council Evidence Request Planning",
  () => {

    it(
      "creates a Council evidence request from an evidence need",
      () => {

        const request =
          councilEvidenceRequestPlanner.plan({

            requester:
              "COUNCIL",

            workId:
              "WORK-017",

            objective:
              "Validate autonomous evidence acquisition.",

            question:
              "Does Council have sufficient evidence?",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-017",

            securityContext:
              createTestSecurityContext(),

            need: {
              needed:
                true,

              reason:
                "Evidence is unavailable.",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-017",

              workId:
                "WORK-017",

              objective:
                "Validate autonomous evidence acquisition.",

              question:
                "Does Council have sufficient evidence?",
            },

          });


        expect(
          request.kind,
        )
          .toBe(
            "COUNCIL_EVIDENCE_REQUEST",
          );


        expect(
          request.requester,
        )
          .toBe(
            "COUNCIL",
          );


        expect(
          request.workId,
        )
          .toBe(
            "WORK-017",
          );


        expect(
          request.objective,
        )
          .toBe(
            "Validate autonomous evidence acquisition.",
          );


        expect(
          request.question,
        )
          .toBe(
            "Does Council have sufficient evidence?",
          );


        expect(
          request.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-017",
          );


        expect(
          request.securityContext,
        )
          .toBeDefined();

      },
    );


    it(
      "does not create a request when evidence is not needed",
      () => {

        expect(
          () =>
            councilEvidenceRequestPlanner.plan({

              requester:
                "COUNCIL",

              workId:
                "WORK-017",

              objective:
                "No evidence request required.",

              question:
                "Is evidence sufficient?",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-017",

              securityContext:
                createTestSecurityContext(),

              need: {
                needed:
                  false,

                reason:
                  "Evidence is available and complete.",

                checkpoint:
                  "MCK-BI-CANH-CONSULTATION-017",

                workId:
                  "WORK-017",

                objective:
                  "No evidence request required.",

                question:
                  "Is evidence sufficient?",
              },

            }),
        )
          .toThrow(
            "Cannot create an evidence request when evidence is not needed.",
          );

      },
    );


    it(
      "preserves the evidence need decision context",
      () => {

        const request =
          councilEvidenceRequestPlanner.plan({

            requester:
              "COUNCIL",

            workId:
              "WORK-017",

            objective:
              "Validate autonomous evidence acquisition.",

            question:
              "Does Council have sufficient evidence?",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-017",

            securityContext:
              createTestSecurityContext(),

            need: {
              needed:
                true,

              reason:
                "Evidence is unavailable.",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-017",

              workId:
                "WORK-017",

              objective:
                "Validate autonomous evidence acquisition.",

              question:
                "Does Council have sufficient evidence?",
            },

          });


        expect(
          request.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-017",
          );


        expect(
          request.workId,
        )
          .toBe(
            "WORK-017",
          );


        expect(
          request.objective,
        )
          .toBe(
            "Validate autonomous evidence acquisition.",
          );


        expect(
          request.question,
        )
          .toBe(
            "Does Council have sufficient evidence?",
          );


        expect(
          request.securityContext,
        )
          .toBeDefined();

      },
    );

  },
);