import { createHash, createPrivateKey, sign } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createReleaseAttestationMessage } from "./release-provenance-signature.mjs";
import { verifyProvenanceTrustAnchor } from "./provenance-trust-policy.mjs";
import { verifyIndependentBuildProvenance } from "./independent-build-provenance.mjs";
import {
  assertReleasePrivateKeyMatchesTrustedKey,
  resolveTrustedReleaseKey,
} from "./release-keyring-policy.mjs";

const privateKeyPem = process.env.MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM;
const keyId = process.env.MYSTICOS_RELEASE_SIGNING_KEY_ID;
const expectedSourceRevision = process.env.MYSTICOS_EXPECTED_RELEASE_SOURCE_REVISION;
const trustedKeyringJson = process.env.MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON;

try {
  if (typeof privateKeyPem !== "string" || !privateKeyPem.trim() ||
      typeof keyId !== "string" || !keyId.trim() ||
      typeof expectedSourceRevision !== "string" ||
      !/^[a-f0-9]{40,64}$/i.test(expectedSourceRevision) ||
      typeof trustedKeyringJson !== "string" || !trustedKeyringJson.trim()) {
    throw new Error("Release signing key, key ID, trusted keyring and independently supplied expected source revision are required.");
  }

  const privateKey = createPrivateKey(privateKeyPem);
  if (privateKey.asymmetricKeyType !== "ed25519") {
    throw new Error("Release signing private key must use Ed25519.");
  }
  const trustedKey = resolveTrustedReleaseKey({
    keyringJson: trustedKeyringJson,
    keyId,
    operation: "sign",
  });
  assertReleasePrivateKeyMatchesTrustedKey(privateKey, trustedKey);

  const dist = resolve(process.cwd(), "dist");
  const provenanceBytes = await readFile(resolve(dist, "mysticos-build-provenance.json"));
  verifyProvenanceTrustAnchor({ provenanceBytes });
  const provenance = JSON.parse(provenanceBytes.toString("utf8"));
  if (provenance.sourceRevision !== expectedSourceRevision) {
    throw new Error("Provenance source revision does not match the release workflow revision.");
  }
  const integrityManifestBytes = await readFile(resolve(dist, "mysticos-build-integrity.json"));
  const integrityManifest = JSON.parse(integrityManifestBytes.toString("utf8"));
  const verified = await verifyIndependentBuildProvenance({
    provenance,
    integrityManifestBytes,
    integrityManifest,
    expectedSourceRevision,
    readAsset: file => readFile(resolve(dist, file)),
    listAssets: async () => (await readdir(resolve(dist, "assets")))
      .filter(file => /\.(?:js|css)$/.test(file))
      .map(file => "assets/" + file),
  });
  const message = createReleaseAttestationMessage(provenanceBytes, provenance.sourceRevision);
  const signature = sign(null, message, privateKey);

  const attestation = {
    schemaVersion: 1,
    attestationType: "mysticos-build-provenance-release-attestation-v1",
    algorithm: "Ed25519",
    keyId,
    provenanceSha256: "sha256:" + createHash("sha256").update(provenanceBytes).digest("hex"),
    signature: signature.toString("base64"),
  };

  await writeFile(
    resolve(dist, "mysticos-build-provenance-attestation.json"),
    JSON.stringify(attestation, null, 2) + "\n",
    { encoding: "utf8", flag: "wx" },
  );
  console.log("[build-provenance-release] SIGNED: detached Ed25519 attestation created for " +
    provenance.sourceRevision + "; assets " + verified.verifiedAssetCount + "; key " + keyId);
} catch (error) {
  console.error("[build-provenance-release] SIGNING FAILED:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
