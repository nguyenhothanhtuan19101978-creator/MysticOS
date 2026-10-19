import { describe, expect, it } from "vitest";

import { DefaultBrowserRealityProofArtifactBuilder } from "../artifact/BrowserRealityProofArtifactBuilder.js";

import {
  JsonBrowserRealityProofArtifactSerializer,
} from "./JsonBrowserRealityProofArtifactSerializer.js";
import {
  createBrowserRealityProofArtifactFixture
}
from "../artifact/testing/createBrowserRealityProofFixture.js";
describe(
  "JsonBrowserRealityProofArtifactSerializer",
  () => {
    it("round-trips a valid proof artifact without information loss", () => {
      const builder =
        new DefaultBrowserRealityProofArtifactBuilder();

      const serializer =
        new JsonBrowserRealityProofArtifactSerializer();

      const original = builder.build(
  createBrowserRealityProofArtifactFixture({
        proofId:
          "MCK-BI-CANH-EVIDENCE-006",
        url:
          "http://127.0.0.1:5173/",
        title:
          "command-center",
        capturedAt:
          "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 1041,
          height: 477,
        },
        signals: [
          "REAL_SCREENSHOT_PRESENT",
          "PNG_SIGNATURE_VALID",
          "REAL_VIEWPORT_VALID",
          "BROWSER_REALITY_REACHABLE",
        ],
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
})
);

      const serialized =
        serializer.serialize(original);

      const restored =
        serializer.deserialize(serialized);

      expect(restored).toEqual(original);
    });

    it("preserves proof validity through serialization", () => {
      const builder =
        new DefaultBrowserRealityProofArtifactBuilder();

      const serializer =
        new JsonBrowserRealityProofArtifactSerializer();

      const original = builder.build(
  createBrowserRealityProofArtifactFixture({
        proofId:
          "MCK-BI-CANH-EVIDENCE-006-VALIDITY",
        url:
          "http://127.0.0.1:5173/",
        title:
          "command-center",
        capturedAt:
          "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 1041,
          height: 477,
        },
        signals: [
          "REAL_SCREENSHOT_PRESENT",
          "PNG_SIGNATURE_VALID",
          "REAL_VIEWPORT_VALID",
          "BROWSER_REALITY_REACHABLE",
        ],
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
        })
);

      const restored =
        serializer.deserialize(
          serializer.serialize(original),
        );

      expect(restored.valid).toBe(true);
      expect(restored.realityState).toBe(
        "OBSERVED",
      );
      expect(restored.confidence).toBe(
        "HIGH",
      );
    });

    it("rejects malformed or incompatible artifacts", () => {
      const serializer =
        new JsonBrowserRealityProofArtifactSerializer();

      expect(() =>
        serializer.deserialize(
          JSON.stringify({
            kind:
              "NOT_A_BROWSER_REALITY_ARTIFACT",
            version: "1.0",
          }),
        ),
      ).toThrow(
        "INVALID_BROWSER_REALITY_PROOF_ARTIFACT_KIND",
      );

      expect(() =>
        serializer.deserialize(
          JSON.stringify({
            kind:
              "BROWSER_REALITY_PROOF_ARTIFACT",
            version: "999.0",
          }),
        ),
      ).toThrow(
        "UNSUPPORTED_BROWSER_REALITY_PROOF_ARTIFACT_VERSION",
      );
    });
  },
);