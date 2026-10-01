import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";


import {
  queryBus,
} from "../../../../communication";


import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilBicanhAutonomousEvidenceWorkProvenance,
} from "../CouncilBicanhAutonomousEvidenceWorkProvenanceContract";


describe(
  "MCK-BI-CANH-CONSULTATION-015.5 — Council Autonomous Evidence Work Provenance",
  () => {

    it(
      "retrieves autonomous evidence work provenance through the query bus",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const result =
          await queryBus.executeAsync<
            CouncilBicanhAutonomousEvidenceWorkProvenance
          >({

            name:
              "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",

            payload: {

  workId:
    "MCK-BI-CANH-CONSULTATION-015.5-WORK",

  objective:
    "Acquire verified evidence provenance for the current dashboard state.",

  requester:
    "COUNCIL",

  checkpoint:
    "MCK-BI-CANH-CONSULTATION-015.5",

  question:
    "Dashboard hi?n t?i có tr?ng thái gì?",

  securityContext:
    createTestSecurityContext(),

},
          });


        expect(result)
          .not
          .toBeNull();


        if (result === null) {

          throw new Error(
            "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE returned null",
          );

        }


        expect(result.kind)
          .toBe(
            "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",
          );


        expect(result.checkpoint)
          .toBe(
            "MCK-BI-CANH-CONSULTATION-015.5",
          );


        expect(result.requester)
          .toBe(
            "COUNCIL",
          );


        expect(result.question)
          .toBe(
            "Dashboard hi?n t?i có tr?ng thái gì?",
          );


        expect(result.assessment)
          .toBeDefined();


        expect(result.severity)
          .toBeDefined();


        expect(
  typeof result.decisionReady,
)
  .toBe(
    "boolean",
  );



        expect(result.evidenceAvailable).toBe(true);
        expect(result.assessment).toBe("PARTIAL");
        expect(result.decisionReady).toBe(false);


        expect(result.sources)
          .toEqual(
            expect.arrayContaining([

              "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

              "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

              "GET_EVIDENCE_BUNDLE",

              "GET_BICANH_REALITY_ASSESSMENT",

              "GET_EVIDENCE_MANIFEST",

              "GET_CONTENT",

              "GET_RUNTIME",

              "GET_FILE_EVIDENCE",

              "GET_DASHBOARD_SNAPSHOT",

            ]),
          );


        expect(result.sources.length)
          .toBe(9);


        expect(result.createdAt)
          .toBeDefined();


        expect(
          Number.isNaN(
            Date.parse(result.createdAt),
          ),
        )
          .toBe(false);


        console.log(
          "=== COUNCIL AUTONOMOUS EVIDENCE WORK PROVENANCE ===",
        );


        console.log(
          JSON.stringify(
            result,
            null,
            2,
          ),
        );

      },
    );

  },
);





