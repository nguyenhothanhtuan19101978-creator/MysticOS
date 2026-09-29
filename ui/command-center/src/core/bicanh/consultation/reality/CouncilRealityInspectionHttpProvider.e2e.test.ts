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
      new CouncilRealityInspectionHttpProvider();

    const artifact =
      await provider.inspect();

    expect(artifact.valid).toBe(true);
  },
  30000,
);
});
