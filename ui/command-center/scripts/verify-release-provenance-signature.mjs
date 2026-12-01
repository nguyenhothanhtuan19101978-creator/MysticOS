import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { verifyIndependentBuildProvenance } from "./independent-build-provenance.mjs";
import { verifyReleaseProvenanceSignature } from "./release-provenance-signature.mjs";
import { resolveTrustedReleaseKey } from "./release-keyring-policy.mjs";

const dist = resolve(process.cwd(), "dist");
const provenancePath = resolve(dist, "mysticos-build-provenance.json");
const attestationPath = resolve(dist, "mysticos-build-provenance-attestation.json");
const trustedKeyringJson = process.env.MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON;
const requireTrusted = process.env.MYSTICOS_REQUIRE_SIGNED_PROVENANCE === "1";

try {
  const provenanceBytes = await readFile(provenancePath);
  let attestation;
  let attestationFound = false;

  try {
    attestation = JSON.parse(await readFile(attestationPath, "utf8"));
    attestationFound = true;
  } catch (error) {
    if (error && error.code === "ENOENT" && !requireTrusted &&
        !trustedKeyringJson) {
      console.warn("[build-provenance-release] UNANCHORED: no detached release attestation or trusted key configured.");
      process.exitCode = 0;
    } else if (error && error.code === "ENOENT") {
      throw new Error("Detached release attestation is missing.");
    } else {
      throw error;
    }
  }

  if (attestationFound) {
    const expectedSourceRevision = process.env.MYSTICOS_EXPECTED_RELEASE_SOURCE_REVISION;
    if (typeof expectedSourceRevision !== "string" ||
        !/^[a-f0-9]{40,64}$/i.test(expectedSourceRevision)) {
      throw new Error("An independently supplied expected release source revision is required to verify a signed artifact.");
    }

    const provenance = JSON.parse(provenanceBytes.toString("utf8"));
    const integrityManifestBytes = await readFile(resolve(dist, "mysticos-build-integrity.json"));
    const integrityManifest = JSON.parse(integrityManifestBytes.toString("utf8"));
    const independent = await verifyIndependentBuildProvenance({
      provenance,
      integrityManifestBytes,
      integrityManifest,
      expectedSourceRevision,
      readAsset: file => readFile(resolve(dist, file)),
      listAssets: async () => (await readdir(resolve(dist, "assets")))
        .filter(file => /\\.(?:js|css)$/.test(file))
        .map(file => "assets/" + file),
    });

    const trustedKey = resolveTrustedReleaseKey({
      keyringJson: trustedKeyringJson,
      keyId: attestation.keyId,
      operation: "verify",
    });
    const result = verifyReleaseProvenanceSignature({
      provenanceBytes,
      attestation,
      trustedPublicKeyPem: trustedKey.publicKeyPem,
      expectedKeyId: trustedKey.keyId,
      requireTrusted: true,
    });
    if (result.externallyAnchored) {
      console.log("[build-provenance-release] PASS: Ed25519 release signature verified; " +
        "key " + result.keyId + "; source revision " + result.sourceRevision +
        "; independently verified assets " + independent.verifiedAssetCount);
    } else {
      console.warn("[build-provenance-release] UNANCHORED: trusted release key not configured.");
    }
  }
} catch (error) {
  console.error("[build-provenance-release] FAIL:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
