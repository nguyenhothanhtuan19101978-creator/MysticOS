import {
  describe,
  expect,
  it,
  beforeEach,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";


import {
  councilAutonomousEvidenceDecisionBridge,
} from "../CouncilAutonomousEvidenceDecisionBridge";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";


beforeEach(async () => {
  await bootCommunication(
    new NodeCouncilBicanhEvidenceFileProvider(),
  );
});


describe(
  "MCK-BI-CANH-CONSULTATION-018 — Council Autonomous Evidence Decision Bridge",
  () => {


    it(
      "requests Bí Cảnh evidence when decision lacks authoritative evidence",
      async () => {

        const result =
          await councilAutonomousEvidenceDecisionBridge.evaluate({

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-018",

            workId:
              "COUNCIL-WORK-018-001",

            objective:
              "Validate current Bí Cảnh evidence state",

            question:
              "Current dashboard state is what?",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

            evidenceAvailable:
              false,

            evidenceComplete:
              false,

            securityContext:
              createTestSecurityContext(),

          });


        expect(
          result.evidenceRequired,
        )
          .toBe(
            true,
          );


        expect(
          result.acquisition.need.needed,
        )
          .toBe(
            true,
          );


        expect(
          result.acquisition.acquired,
        )
          .toBe(
            true,
          );


        expect(
          result.acquisition.bundle,
        )
          .not
          .toBeNull();


        expect(
          result.authority.state,
        )
          .toBe(
            "AUTHORITATIVE",
          );


        expect(
          result.authority.authoritative,
        )
          .toBe(
            true,
          );


        expect(
          result.authority.complete,
        )
          .toBe(
            true,
          );


        expect(
          result.decisionReady,
        )
          .toBe(
            true,
          );

      },
    );



    it(
      "does not self-authorize from caller evidence flags without authoritative provenance",
      async () => {

        const result =
          await councilAutonomousEvidenceDecisionBridge.evaluate({

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-018",

            workId:
              "COUNCIL-WORK-018-002",

            objective:
              "Reject caller-provided evidence authority without provenance",

            question:
              "Is current evidence sufficient?",

            evidenceAvailable:
              true,

            evidenceComplete:
              true,

            securityContext:
              createTestSecurityContext(),

          });


        /*
         * The caller claims that evidence is available
         * and complete, so acquisition may legitimately
         * skip requesting new evidence.
         *
         * These flags are acquisition context only.
         * They must not create Council evidence authority.
         */
        expect(
          result.evidenceRequired,
        )
          .toBe(
            false,
          );


        expect(
          result.acquisition.need.needed,
        )
          .toBe(
            false,
          );


        expect(
          result.acquisition.request,
        )
          .toBe(
            null,
          );


        /*
         * No authoritative Bí Cảnh bundle was supplied
         * to the evaluator.
         */
        expect(
          result.acquisition.bundle,
        )
          .toBe(
            null,
          );


        expect(
          result.authority.state,
        )
          .toBe(
            "UNAVAILABLE",
          );


        expect(
          result.authority.authoritative,
        )
          .toBe(
            false,
          );


        expect(
          result.authority.complete,
        )
          .toBe(
            false,
          );


        /*
         * Caller-provided evidenceAvailable=true and
         * evidenceComplete=true must never self-authorize
         * a Council decision.
         */
        expect(
          result.decisionReady,
        )
          .toBe(
            false,
          );

      },
    );


  },
);