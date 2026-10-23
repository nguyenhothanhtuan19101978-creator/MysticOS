import { describe, expect, it } from "vitest";

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  CouncilBicanhRealityInspectionInvocation,
} from "../CouncilBicanhRealityInspectionInvocation";

import type {
  CouncilRealityInspectionProvider,
} from "../CouncilRealityInspectionProvider";

import type {
  BrowserRealityProofArtifact,
} from "../../../evidence/artifact/BrowserRealityProofArtifactContract";

describe("Council reality inspection browser boundary", () => {
  it("does not statically import the Node-only Playwright producer", () => {
    const sourcePath = resolve(
      process.cwd(),
      "src/core/bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation.ts",
    );

    const source = readFileSync(
      sourcePath,
      "utf8",
    );

    expect(source).not.toContain(
      'from "../../evidence/artifact/BrowserRealityProofArtifactProducer"',
    );
  });

  it("accepts a browser-safe provider through dependency injection", () => {
    const artifact: BrowserRealityProofArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "BOUNDARY-INJECTION-TEST",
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

    const provider: CouncilRealityInspectionProvider = {
      async inspect() {
        return artifact;
      },
    };

    const invocation =
      new CouncilBicanhRealityInspectionInvocation(
        provider,
      );

    expect(invocation).toBeDefined();
  });
});