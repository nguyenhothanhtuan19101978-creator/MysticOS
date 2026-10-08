import { afterEach, describe, expect, it, vi } from "vitest";

import type {
  BrowserRealityProofArtifact,
} from "../../../evidence/artifact/BrowserRealityProofArtifactContract";

import {
  CouncilRealityInspectionHttpProvider,
} from "../CouncilRealityInspectionHttpProvider";

describe("Council reality inspection HTTP provider", () => {
  it("requests reality inspection from the Node boundary", async () => {
    const artifact: BrowserRealityProofArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "HTTP-BOUNDARY-TEST",
      valid: true,
      source: "REAL_BROWSER_SCREENSHOT",
      url: "http://localhost:5173/",
      title: "command-center",
      capturedAt: "2026-09-17T00:00:00.000Z",
      content: {
        visibleText: "MysticOS",
        headings: [],
        counts: {
          headings: 0,
          interactive: 0,
          totalElements: 0,
        },
      },
      viewport: {
        width: 1280,
        height: 720,
      },
      realityState: "OBSERVED",
      confidence: "HIGH",
      signals: [],
      proof: {
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      },
    };

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(
          JSON.stringify(artifact),
          {
            status: 200,
            headers: {
              "Content-Type":
                "application/json",
            },
          },
        ),
      );

    const provider =
      new CouncilRealityInspectionHttpProvider();

    const result =
      await provider.inspect();

    expect(result).toEqual(artifact);

    expect(fetchMock).toHaveBeenCalledWith(
  "http://127.0.0.1:5173/__mysticos/council/reality-inspection",
  expect.objectContaining({
    method: "POST",
  }),
);

    fetchMock.mockRestore();
  });
  it("fails closed when Reality Inspection HTTP is unavailable", async () => {
  vi.spyOn(globalThis, "fetch").mockRejectedValue(
    new Error("ECONNREFUSED"),
  );

  const provider = new CouncilRealityInspectionHttpProvider();

  await expect(provider.inspect()).rejects.toThrow(
    "Council Reality Inspection HTTP provider unavailable and fallback is disabled.",
  );
});
});