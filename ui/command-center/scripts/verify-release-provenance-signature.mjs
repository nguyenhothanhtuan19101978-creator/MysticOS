import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { verifyReleaseProvenanceSignature } from "./release-provenance-signature.mjs";

const dist = resolve(process.cwd(), "dist");
const provenancePath = resolve(dist, "mysticos-build-provenance.json");
const attestationPath = resolve(dist, "mysticos-build-provenance-attestation.json");
const trustedPublicKeyPem = process.env.MYSTICOS_TRUSTED_RELEASE_PUBLIC_KEY_PEM;
const expectedKeyId = process.env.MYSTICOS_TRUSTED_RELEASE_KEY_ID;
const requireTrusted = process.env.MYSTICOS_REQUIRE_SIGNED_PROVENANCE === "1";

try {
  const provenanceBytes = await readFile(provenancePath);
  const provenance = JSON.parse(provenanceBytes.toString("utf8"));
  let attestation;
  let attestationFound = false;

  try {
    attestation = JSON.parse(await readFile(attestationPath, "utf8"));
    attestationFound = true;
  } catch (error) {
    if (error && error.code === "ENOENT" && !requireTrusted &&
        !trustedPublicKeyPem && !expectedKeyId) {
      console.warn("[build-provenance-release] UNANCHORED: no detached release attestation or trusted key configured.");
      process.exitCode = 0;
    } else if (error && error.code === "ENOENT") {
      throw new Error("Detached release attestation is missing.");
    } else {
      throw error;
    }
  }

  if (attestationFound) {
    const result = verifyReleaseProvenanceSignature({
      provenanceBytes,
      attestation,
      trustedPublicKeyPem,
      expectedKeyId,
      requireTrusted,
    });
    if (result.externallyAnchored) {
      console.log("[build-provenance-release] PASS: Ed25519 release signature verified; " +
        "key " + result.keyId + "; source revision " + result.sourceRevision);
    } else {
      console.warn("[build-provenance-release] UNANCHORED: trusted release key not configured.");
    }
  }
} catch (error) {
  console.error("[build-provenance-release] FAIL:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
