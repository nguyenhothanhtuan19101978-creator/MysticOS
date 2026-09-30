import { describe, expect, it } from "vitest";
import { FounderCouncilAwarenessIntegration } from "../FounderCouncilAwarenessIntegration";


describe(
  "Founder Council Awareness Integration",
  () => {

    it(
      "projects council decision into founder awareness context",
      () => {

        const integration =
          new FounderCouncilAwarenessIntegration();


        const result =
          integration.integrate({

            question:
              "Should execute decision",

            decision:
              "Proceed with governed execution",

            source:
              "COUNCIL",

            timestamp:
              Date.now(),

          });


        expect(result.source)
          .toBe("COUNCIL");


        expect(result.content)
          .toBe(
            "Proceed with governed execution",
          );

      },
    );

  },
);