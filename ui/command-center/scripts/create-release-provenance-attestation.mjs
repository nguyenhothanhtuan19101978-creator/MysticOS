import { createPrivateKey, sign } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createReleaseAttestationMessage } from "./release-provenance-signature.mjs";

const privateKeyPem = process.env.MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM;
const keyId = process.env.MYSTICOS_RELEASE_SIGNING_KEY_ID;

try {
  if (typeof privateKeyPem !== "string" || !privateKeyPem.trim() ||
      typeof keyId !== "string" || !keyId.trim()) {
    throw new Error("Release signing private key and key ID must be supplied by the isolated release signer.");
  }

  const privateKey = createPrivateKey(privateKeyPem);
  if (privateKey.asymmetricKeyType !== "ed25519") {
    throw new Error("Release signing private key must use Ed25519.");
  }

  const dist = resolve(process.cwd(), "dist");
  const provenanceBytes = await readFile(resolve(dist, "mysticos-build-provenance.json"));
  const provenance = JSON.parse(provenanceBytes.toString("utf8"));
  const message = createReleaseAttestationMessage(provenanceBytes, provenance.sourceRevision);
  const signature = sign(null, message, privateKey);

  const attestation = {
    schemaVersion: 1,
    attestationType: "mysticos-build-provenance-release-attestation-v1",
    algorithm: "Ed25519",
    keyId,
    provenanceSha256: "sha256:" + (await import("node:crypto"))
      .createHash("sha256").update(provenanceBytes).digest("hex"),
    signature: signature.toString("base64"),
  };

  await writeFile(
    resolve(dist, "mysticos-build-provenance-attestation.json"),
    JSON.stringify(attestation, null, 2) + "\n",
    { encoding: "utf8", flag: "wx" },
  );
  console.log("[build-provenance-release] SIGNED: detached Ed25519 attestation created for " +
    provenance.sourceRevision + "; key " + keyId);
} catch (error) {
  console.error("[build-provenance-release] SIGNING FAILED:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
