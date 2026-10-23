import {
  describe,
  expect,
  it,
} from "vitest";

import {
  BrowserCouncilBicanhEvidenceFileProvider,
} from "./BrowserCouncilBicanhEvidenceFileProvider.js";

describe(
  "MCK-BI-CANH-EVIDENCE-RETRIEVAL-BROWSER",
  () => {
    it(
      "rejects a nonexistent file served by the SPA fallback",
      async () => {
        const provider =
          new BrowserCouncilBicanhEvidenceFileProvider();

        const result =
          await provider.capture(
            "http://localhost:5173/evidence/DOES-NOT-EXIST-PHASE4-001.txt",
          );

        expect(
          result.available,
        ).toBe(false);

        expect(
          result.content,
        ).toBeNull();
      },
    );
  },
);