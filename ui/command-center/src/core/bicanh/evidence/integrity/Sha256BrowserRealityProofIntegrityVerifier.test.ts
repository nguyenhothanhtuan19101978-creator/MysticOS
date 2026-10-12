import { describe, expect, it } from "vitest";

import { DefaultBrowserRealityProofArtifactBuilder } from "../artifact/BrowserRealityProofArtifactBuilder";

import {
  createBrowserRealityProofArtifactFixture,
} from "../artifact/testing/createBrowserRealityProofFixture";

import {
  Sha256BrowserRealityProofIntegrityVerifier,
} from "./Sha256BrowserRealityProofIntegrityVerifier";

function createArtifact() {
  const builder =
    new DefaultBrowserRealityProofArtifactBuilder();

  return builder.build(
    createBrowserRealityProofArtifactFixture({
      proofId: "MCK-BI-CANH-EVIDENCE-007",
      url: "http://127.0.0.1:5173/",
      title: "command-center",
      capturedAt: "2026-08-23T10:59:55.547Z",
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
    }),
  );
}

describe(
  "Sha256BrowserRealityProofIntegrityVerifier",
  () => {
    it("creates a deterministic SHA-256 fingerprint", () => {
      const verifier =
        new Sha256BrowserRealityProofIntegrityVerifier();

      const artifact = createArtifact();

      const first =
        verifier.fingerprint(artifact);

      const second =
        verifier.fingerprint(artifact);

      expect(first.algorithm).toBe(
        "SHA-256",
      );

      expect(first.fingerprint).toBe(
        second.fingerprint,
      );

      expect(first.fingerprint).toMatch(
        /^[a-f0-9]{64}$/,
      );
    });

    it("accepts an unchanged proof artifact", () => {
      const verifier =
        new Sha256BrowserRealityProofIntegrityVerifier();

      const artifact = createArtifact();

      const integrity =
        verifier.fingerprint(artifact);

      expect(
        verifier.verify(
          artifact,
          integrity,
        ),
      ).toBe(true);
    });

    it("detects a tampered proof artifact", () => {
      const verifier =
        new Sha256BrowserRealityProofIntegrityVerifier();

      const artifact = createArtifact();

      const integrity =
        verifier.fingerprint(artifact);

      const tamperedArtifact = {
        ...artifact,
        title: "TAMPERED_REALITY",
      };

      expect(
        verifier.verify(
          tamperedArtifact,
          integrity,
        ),
      ).toBe(false);
    });

    it("treats capture IDs and timestamps as per-capture artifact content", () => {
      const verifier = new Sha256BrowserRealityProofIntegrityVerifier();
      const original = createArtifact();
      const integrity = verifier.fingerprint(original);
      const nextCapture = {
        ...original,
        proofId: "MCK-BI-CANH-EVIDENCE-008",
        capturedAt: "2026-10-12T11:00:00.000Z",
      };

      expect(verifier.verify(nextCapture, integrity)).toBe(false);
    });

    it("detects tampered proof content", () => {
      const verifier =
        new Sha256BrowserRealityProofIntegrityVerifier();

      const artifact = createArtifact();

      const integrity =
        verifier.fingerprint(artifact);

      const tamperedArtifact = {
        ...artifact,
        content: {
          ...artifact.content,
          visibleText: "TAMPERED_REALITY",
        },
      };

      expect(
        verifier.verify(
          tamperedArtifact,
          integrity,
        ),
      ).toBe(false);
    });
  },
);
