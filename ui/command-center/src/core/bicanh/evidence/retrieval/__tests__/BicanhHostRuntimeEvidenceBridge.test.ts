import {
  describe,
  expect,
  it,
} from "vitest";


import {
  DefaultBicanhHostRuntimeEvidenceBridge,
} from "../BicanhHostRuntimeEvidenceBridge.js";


describe(
  "MCK-BI-CANH-EVIDENCE-RETRIEVAL-006",
  () => {

    it(
      "creates host runtime evidence bridge",
      async () => {

        const bridge =
          new DefaultBicanhHostRuntimeEvidenceBridge();


        const result =
          await bridge.readFile({
            path:
              "src/App.tsx",
          });


        expect(result).toBeTruthy();

        expect(result.resource).toBe(
          "src/App.tsx",
        );

        expect(result).toHaveProperty(
          "available",
        );

        expect(result).toHaveProperty(
          "capturedAt",
        );

      },
    );

  },
);