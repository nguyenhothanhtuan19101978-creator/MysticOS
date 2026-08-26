import {
  describe,
  expect,
  it,
} from "vitest";


import {
  CouncilWorkingMemoryRuntime,
} from "../CouncilWorkingMemoryRuntime";


describe(
  "MCK-BI-CANH-CONSULTATION-015.3 Council Working Memory Runtime",
  () => {


    it(
      "stores Council Evidence Finding into working memory",
      () => {


        const runtime =
          new CouncilWorkingMemoryRuntime();


        runtime.recordFinding({

          kind:
            "COUNCIL_BICANH_EVIDENCE_FINDING",


          checkpoint:
            "MCK-BI-CANH-CONSULTATION-014",


          assessment:
            "OBSERVED",


          severity:
            "INFO",


          evidenceAvailable:
            true,


          contentAvailable:
            true,


          runtimeAvailable:
            true,


          manifestComplete:
            true,

            fileEvidenceContent:
  null,


          runtimeSource:
            "browser",


          runtimeRendering:
            true,


          runtimeOnline:
            true,


          runtimeHealthErrors:
            [],


          runtimeHealthWarnings:
            [],


          capturedAt:
            new Date().toISOString(),


          finding:
            "Evidence Bundle observed successfully",


          recommendation:
            "Continue Council consultation",

        });



        const memory =
          runtime.recall();


        expect(memory.length)
          .toBe(1);


        expect(memory[0].assessment)
          .toBe("OBSERVED");

      },
    );

  },
);