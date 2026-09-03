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
beforeEach(async () => {

  await bootCommunication();

});
describe(
  "MCK-BI-CANH-CONSULTATION-017 — Council Autonomous Evidence Decision Bridge",
  () => {


    it(
      "requests Bí Cảnh evidence when decision lacks authoritative evidence",
      async () => {

        const result =
          await councilAutonomousEvidenceDecisionBridge.evaluate({

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-017",

            workId:
              "COUNCIL-WORK-017-001",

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
console.log(
  JSON.stringify(
    result,
    null,
    2,
  ),
);
console.log(
  "DECISION BRIDGE RESULT",
  JSON.stringify(
    result,
    null,
    2,
  ),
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
          result.decisionReady,
        )
          .toBe(
            true,
          );

      },
    );



    it(
      "skips acquisition when evidence is already authoritative and complete",
      async () => {

        const result =
          await councilAutonomousEvidenceDecisionBridge.evaluate({

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-017",

            workId:
              "COUNCIL-WORK-017-002",

            objective:
              "Use existing evidence",

            question:
              "Is current evidence sufficient?",

            evidenceAvailable:
              true,

            evidenceComplete:
              true,

            securityContext:
              createTestSecurityContext(),
          });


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


        expect(
          result.decisionReady,
        )
          .toBe(
            true,
          );

      },
    );


  },
);

