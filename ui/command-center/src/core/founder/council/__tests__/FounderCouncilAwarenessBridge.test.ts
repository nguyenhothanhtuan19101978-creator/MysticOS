import { describe, expect, it } from "vitest";

import { FounderCouncilAwarenessBridge } from "../FounderCouncilAwarenessBridge";


describe(
  "FounderCouncilAwarenessBridge",
  () => {

    it(
      "projects founder insight into council decision context",
      () => {

        const bridge =
          new FounderCouncilAwarenessBridge();


        const context =
          bridge.project({

            id:
              "insight-001",

            level:
              "INFO",

            source:
              "FOUNDER_AWARENESS",

            summary:
              "Runtime condition observed",

            timestamp:
              123456,

          });


        expect(
          context.source,
        )
        .toBe(
          "COUNCIL",
        );


        expect(
  context.content,
)
.toBe(
  "Runtime condition observed",
);


        expect(
          context.timestamp,
        )
        .toBe(
          123456,
        );

      },
    );

  },
);