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
            content:
              "Proceed with governed execution",

            source:
              "COUNCIL",

            timestamp:
              123456,
          });

        expect(result.source)
          .toBe("COUNCIL");

        expect(result.content)
          .toBe(
            "Proceed with governed execution",
          );

        expect(result.timestamp)
          .toBe(123456);
      },
    );
  },
);