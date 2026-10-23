import {
  describe,
  expect,
  it,
} from "vitest";


import {
  councilEvidenceNeedDetector,
} from "../CouncilEvidenceNeedDetector";


describe(
  "MCK-BI-CANH-CONSULTATION-016 — Council Evidence Need Detection",
  () => {

    const baseInput = {

      checkpoint:
        "MCK-BI-CANH-CONSULTATION-016",

      workId:
        "WORK-016",

      objective:
        "Validate autonomous evidence acquisition readiness.",

      question:
        "Does Council have sufficient evidence for the decision?",

    };


    it(
      "does not request evidence when evidence is available and complete",
      () => {

        const result =
          councilEvidenceNeedDetector.detect({

            ...baseInput,

            evidenceAvailable:
              true,

            evidenceComplete:
              true,

          });


        expect(
          result,
        )
          .toBeDefined();


        expect(
          result.needed,
        )
          .toBe(
            false,
          );


        expect(
          result.reason,
        )
          .toBe(
            "Evidence is available and complete.",
          );


        expect(
          result.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-016",
          );


        expect(
          result.workId,
        )
          .toBe(
            "WORK-016",
          );

      },
    );


    it(
      "requests evidence when evidence is unavailable",
      () => {

        const result =
          councilEvidenceNeedDetector.detect({

            ...baseInput,

            evidenceAvailable:
              false,

            evidenceComplete:
              false,

          });


        expect(
          result.needed,
        )
          .toBe(
            true,
          );


        expect(
          result.reason,
        )
          .toBe(
            "Evidence is unavailable.",
          );

      },
    );


    it(
      "requests evidence when evidence is available but incomplete",
      () => {

        const result =
          councilEvidenceNeedDetector.detect({

            ...baseInput,

            evidenceAvailable:
              true,

            evidenceComplete:
              false,

          });


        expect(
          result.needed,
        )
          .toBe(
            true,
          );


        expect(
          result.reason,
        )
          .toBe(
            "Evidence is available but incomplete.",
          );

      },
    );


    it(
      "preserves the decision context required to request evidence",
      () => {

        const result =
          councilEvidenceNeedDetector.detect({

            ...baseInput,

            evidenceAvailable:
              false,

            evidenceComplete:
              false,

          });


        expect(
          result.checkpoint,
        )
          .toBe(
            baseInput.checkpoint,
          );


        expect(
          result.workId,
        )
          .toBe(
            baseInput.workId,
          );


        expect(
          result.objective,
        )
          .toBe(
            baseInput.objective,
          );


        expect(
          result.question,
        )
          .toBe(
            baseInput.question,
          );

      },
    );

  },
);
