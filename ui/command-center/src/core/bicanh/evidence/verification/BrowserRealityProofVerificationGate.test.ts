import { describe, expect, it } from "vitest";

import { DefaultBrowserRealityProofVerificationGate } from "./BrowserRealityProofVerificationGate";

import { createHash } from "node:crypto";

function fingerprint(value: unknown): string {
  return createHash("sha256")
    .update(JSON.stringify(value), "utf8")
    .digest("hex");
}

function validArtifact() {
  return {
    kind: "BROWSER_REALITY_PROOF_ARTIFACT",
    valid: true,
    url: "http://127.0.0.1:5173/",
    title: "command-center",
  };
}

describe("DefaultBrowserRealityProofVerificationGate", () => {
  it("verifies a valid and untampered proof artifact", () => {
    const artifact = validArtifact();

    const gate =
      new DefaultBrowserRealityProofVerificationGate();

    const result = gate.verify({
      artifact,
      expectedFingerprint: fingerprint(artifact),
    });

    expect(result.verified).toBe(true);
    expect(result.integrityValid).toBe(true);
    expect(result.proofValid).toBe(true);
    expect(result.reasons).toContain(
      "REALITY_PROOF_VERIFIED",
    );
  });

  it("rejects a tampered proof artifact", () => {
    const artifact = validArtifact();

    const gate =
      new DefaultBrowserRealityProofVerificationGate();

    const expectedFingerprint = fingerprint(artifact);

    const tamperedArtifact = {
      ...artifact,
      title: "tampered",
    };

    const result = gate.verify({
      artifact: tamperedArtifact,
      expectedFingerprint,
    });

    expect(result.verified).toBe(false);
    expect(result.integrityValid).toBe(false);
    expect(result.proofValid).toBe(true);
    expect(result.reasons).toContain(
      "INTEGRITY_INVALID",
    );
    expect(result.reasons).toContain(
      "REALITY_PROOF_REJECTED",
    );
  });

  it("rejects an invalid proof artifact", () => {
    const artifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      valid: false,
    };

    const gate =
      new DefaultBrowserRealityProofVerificationGate();

    const result = gate.verify({
      artifact,
      expectedFingerprint: fingerprint(artifact),
    });

    expect(result.verified).toBe(false);
    expect(result.integrityValid).toBe(true);
    expect(result.proofValid).toBe(false);
    expect(result.reasons).toContain(
      "PROOF_INVALID",
    );
  });
});
