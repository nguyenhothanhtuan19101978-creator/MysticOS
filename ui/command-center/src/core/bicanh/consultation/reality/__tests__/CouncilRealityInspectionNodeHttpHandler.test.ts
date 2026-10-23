import { describe, expect, it, vi } from "vitest";

import type {
  BrowserRealityProofArtifact,
} from "../../../evidence/artifact/BrowserRealityProofArtifactContract";

import {
  CouncilRealityInspectionNodeHandler,
} from "../CouncilRealityInspectionNodeHandler";

describe("Council reality inspection Node HTTP boundary", () => {
  it("returns the produced reality artifact as JSON", async () => {
    const artifact: BrowserRealityProofArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "NODE-HTTP-BOUNDARY-TEST",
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

    const producer = {
      produce: vi.fn().mockResolvedValue(artifact),
    };

    const handler =
      new CouncilRealityInspectionNodeHandler(
        producer,
      );

    const req = {
      method: "POST",
    };

    const response = {
      statusCode: 0,
      headers: new Map<string, string>(),
      body: "",
      setHeader(name: string, value: string) {
        this.headers.set(name, value);
      },
      end(value: string) {
        this.body = value;
      },
    };

    await handler.handleHttp(
      req,
      response,
    );

    expect(response.statusCode).toBe(200);

    expect(
      response.headers.get("Content-Type"),
    ).toBe("application/json");

    expect(
      JSON.parse(response.body),
    ).toEqual(artifact);

    expect(
      producer.produce,
    ).toHaveBeenCalledTimes(1);
  });
});