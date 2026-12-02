import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { verifyProvenanceTrustAnchor } from "./provenance-trust-policy.mjs";

const provenancePath = resolve(process.cwd(), "release-metadata", "mysticos-build-provenance.json");
const requireTrusted = process.env.MYSTICOS_REQUIRE_TRUSTED_PROVENANCE === "1";
const expectedSha256 = process.env.MYSTICOS_EXPECTED_PROVENANCE_SHA256;

try {
  const provenanceBytes = await readFile(provenancePath);
  const result = verifyProvenanceTrustAnchor({
    provenanceBytes,
    expectedSha256,
    requireTrusted,
  });

  if (result.externallyAnchored) {
    console.log("[build-provenance-trust] PASS: external SHA-256 pin matched; " +
      result.provenanceSha256);
  } else {
    console.warn("[build-provenance-trust] UNANCHORED: no external trust pin supplied; " +
      "local integrity checks are not an external authenticity guarantee; " + result.provenanceSha256);
  }
} catch (error) {
  console.error("[build-provenance-trust] FAIL:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
