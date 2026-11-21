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
    60000,
  );

  it(
    "returns the same committed artifact for a repeated operation identity",
    async () => {
      const operationId = "e".repeat(64);
      const endpoint = "http://127.0.0.1:5173/__mysticos/council/reality-inspection";
      const request = () => fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Council-Operation-Id": operationId,
        },
        body: JSON.stringify({}),
      });

      const firstResponse = await request();
      expect(firstResponse.status).toBe(200);
      expect(firstResponse.headers.get("X-Council-Operation-Mode")).toBe("DURABLE_IDEMPOTENT");
      expect(firstResponse.headers.get("X-Council-Operation-Replayed")).toBe("false");
      const firstArtifact = await firstResponse.json();

      const replayResponse = await request();
      expect(replayResponse.status).toBe(200);
      expect(replayResponse.headers.get("X-Council-Operation-Mode")).toBe("DURABLE_IDEMPOTENT");
      expect(replayResponse.headers.get("X-Council-Operation-Replayed")).toBe("true");
      const replayArtifact = await replayResponse.json();

      expect(replayArtifact).toEqual(firstArtifact);
      expect(replayArtifact.proofId).toBe(firstArtifact.proofId);
    },
    30000,
  );
});
