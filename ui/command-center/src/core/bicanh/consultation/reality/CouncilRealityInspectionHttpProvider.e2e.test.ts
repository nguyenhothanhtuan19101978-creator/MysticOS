import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../test/e2e/ViteE2ERuntime";
import { CouncilRealityInspectionHttpProvider } from "./CouncilRealityInspectionHttpProvider";

describe("Council Reality Inspection HTTP isolation", () => {
  beforeAll(async () => {
    await startViteE2ERuntime();
  });

  afterAll(async () => {
    await stopViteE2ERuntime();
  });

   it(
    "fetches Reality Inspection directly from the E2E Vite runtime",
    async () => {
      const provider =
        new CouncilRealityInspectionHttpProvider({
          allowFallback: false,
        });

      const artifact =
        await provider.inspect();

      expect(artifact.valid).toBe(true);
      expect(artifact.url).toBe(
        "http://127.0.0.1:5174/e2e-reality.html",
      );
      expect(artifact.proof.browserRealityReachable).toBe(true);
      expect(artifact.proof.evidenceAccepted).toBe(true);
      expect(artifact.signals).not.toContain(
        "REALITY_INSPECTION_FALLBACK",
      );
    },
    30000,
  );
});
