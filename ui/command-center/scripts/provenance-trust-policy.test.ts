// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyProvenanceTrustAnchor } from "./provenance-trust-policy.mjs";

const provenance = {
  schemaVersion: 2,
  attestationType: "mysticos-build-provenance-v2",
  sourceRevision: "a".repeat(40),
};
const provenanceBytes = new TextEncoder().encode(
  JSON.stringify(provenance, null, 2) + "\n",
);
const digest =
  "sha256:" + createHash("sha256").update(provenanceBytes).digest("hex");

describe("provenance external trust-anchor policy", () => {
  it("reports local provenance as unanchored when no external pin is supplied", () => {
    const result = verifyProvenanceTrustAnchor({ provenanceBytes });
    expect(result.trustStatus).toBe("UNANCHORED");
    expect(result.externallyAnchored).toBe(false);
    expect(result.provenanceSha256).toBe(digest);
  });

  it("requires an external pin when strict trust mode is enabled", () => {
    expect(() =>
      verifyProvenanceTrustAnchor({
        provenanceBytes,
        requireTrusted: true,
      }),
    ).toThrow(/external provenance SHA-256 pin is required/i);
  });

  it("accepts an exact externally supplied digest pin", () => {
    const result = verifyProvenanceTrustAnchor({
      provenanceBytes,
      expectedSha256: digest,
      requireTrusted: true,
    });
    expect(result.trustStatus).toBe("TRUSTED_PIN_MATCH");
    expect(result.externallyAnchored).toBe(true);
  });

  it("rejects provenance bytes changed after the pin was recorded", () => {
    const tampered = new TextEncoder().encode(
      JSON.stringify(
        { ...provenance, sourceRevision: "b".repeat(40) },
        null,
        2,
      ) + "\n",
    );
    expect(() =>
      verifyProvenanceTrustAnchor({
        provenanceBytes: tampered,
        expectedSha256: digest,
      }),
    ).toThrow(/does not match the externally supplied/i);
  });

  it("rejects malformed external digest pins", () => {
    expect(() =>
      verifyProvenanceTrustAnchor({
        provenanceBytes,
        expectedSha256: "sha256:invalid",
      }),
    ).toThrow(/expected provenance pin/i);
  });

  it("rejects non-canonical JSON bytes", () => {
    const reformatted = new TextEncoder().encode(JSON.stringify(provenance));
    expect(() =>
      verifyProvenanceTrustAnchor({
        provenanceBytes: reformatted,
      }),
    ).toThrow(/canonical generated format/i);
  });

  it("rejects invalid or empty provenance bytes", () => {
    expect(() =>
      verifyProvenanceTrustAnchor({
        provenanceBytes: new Uint8Array(),
      }),
    ).toThrow(/non-empty provenance bytes/i);
  });
});
