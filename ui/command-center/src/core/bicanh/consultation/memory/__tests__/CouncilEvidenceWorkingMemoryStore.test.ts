import {
  describe,
  expect,
  it,
} from "vitest";


import {
  CouncilEvidenceWorkingMemoryStore,
} from "../CouncilEvidenceWorkingMemoryStore";


describe(
  "MCK-BI-CANH-CONSULTATION-015.2 Council Evidence Working Memory",
  () => {

    it(
      "Council can remember and recall Evidence Finding",
      () => {

        const memory =
          new CouncilEvidenceWorkingMemoryStore();


        memory.remember({

          kind:
            "COUNCIL_EVIDENCE_WORKING_MEMORY_ENTRY",

          id:
            "evidence-001",

          checkpoint:
            "MCK-BI-CANH-CONSULTATION-014",

          assessment:
            "OBSERVED",

          finding:
            "Council received live Evidence Bundle from Bí Cảnh",

          recommendation:
            "Continue consultation",

          references: [
            {
              evidenceId:
                "bundle-001",

              checkpoint:
                "LIVE",

              source:
                "BICANH",

              kind:
                "BUNDLE",

              capturedAt:
                new Date().toISOString(),
            },
          ],

          createdAt:
            new Date().toISOString(),
        });


        const result =
          memory.recall({
            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014",
          });


        expect(result.length)
          .toBe(1);


        expect(result[0].assessment)
          .toBe("OBSERVED");

      },
    );

  },
);