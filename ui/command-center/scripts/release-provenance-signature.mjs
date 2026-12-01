import { createHash, createPublicKey, verify as verifySignature } from "node:crypto";

const ATTESTATION_TYPE = "mysticos-build-provenance-release-attestation-v1";
const SIGNING_CONTEXT = "MysticOS build provenance release attestation v1\n";

function sha256(bytes) {
  return "sha256:" + createHash("sha256").update(bytes).digest("hex");
}

function exactKeys(value, expected) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Release attestation must be an object.");
  }
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (actual.length !== wanted.length || actual.some((key, index) => key !== wanted[index])) {
    throw new Error("Release attestation contains missing or unexpected fields.");
  }
}

export function createReleaseAttestationMessage(provenanceBytes, sourceRevision) {
  if (!ArrayBuffer.isView(provenanceBytes) || provenanceBytes.BYTES_PER_ELEMENT !== 1 ||
      provenanceBytes.byteLength === 0) {
    throw new Error("Non-empty provenance bytes are required.");
  }
  if (typeof sourceRevision !== "string" || !/^[a-f0-9]{40,64}$/i.test(sourceRevision)) {
    throw new Error("A resolved source revision is required.");
  }
  return Buffer.from(
    SIGNING_CONTEXT + sha256(provenanceBytes) + "\n" + sourceRevision + "\n",
    "utf8",
  );
}

export function verifyReleaseProvenanceSignature({
  provenanceBytes,
  attestation,
  trustedPublicKeyPem,
  expectedKeyId,
  requireTrusted = false,
}) {
  if (!trustedPublicKeyPem && !expectedKeyId && !requireTrusted) {
    throw new Error("A detached attestation cannot be accepted without an externally trusted release key.");
  }
  if (!trustedPublicKeyPem || !expectedKeyId) {
    throw new Error("Trusted Ed25519 release public key and key ID are required.");
  }
  if (typeof trustedPublicKeyPem !== "string" || !trustedPublicKeyPem.trim() ||
      typeof expectedKeyId !== "string" || !expectedKeyId.trim()) {
    throw new Error("Trusted release key configuration is invalid.");
  }
  if (!ArrayBuffer.isView(provenanceBytes) || provenanceBytes.BYTES_PER_ELEMENT !== 1 ||
      provenanceBytes.byteLength === 0) {
    throw new Error("Non-empty provenance bytes are required.");
  }
  let provenance;
  try {
    provenance = JSON.parse(Buffer.from(provenanceBytes).toString("utf8"));
  } catch {
    throw new Error("Provenance bytes must contain valid JSON.");
  }
  if (!provenance || typeof provenance !== "object" || Array.isArray(provenance)) {
    throw new Error("Parsed provenance must be an object.");
  }

  exactKeys(attestation, [
    "schemaVersion", "attestationType", "algorithm",
    "keyId", "provenanceSha256", "signature",
  ]);
  if (attestation.schemaVersion !== 1 || attestation.attestationType !== ATTESTATION_TYPE ||
      attestation.algorithm !== "Ed25519") {
    throw new Error("Unsupported release attestation schema or algorithm.");
  }
  if (attestation.keyId !== expectedKeyId) {
    throw new Error("Release attestation key ID does not match the trusted release key.");
  }

  const actualDigest = sha256(provenanceBytes);
  if (attestation.provenanceSha256 !== actualDigest) {
    throw new Error("Release attestation provenance digest mismatch.");
  }
  if (typeof provenance.sourceRevision !== "string" ||
      !/^[a-f0-9]{40,64}$/i.test(provenance.sourceRevision)) {
    throw new Error("Provenance source revision is invalid.");
  }
  if (typeof attestation.signature !== "string" ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(attestation.signature)) {
    throw new Error("Release attestation signature encoding is invalid.");
  }
  const signature = Buffer.from(attestation.signature, "base64");
  if (signature.length !== 64 || signature.toString("base64") !== attestation.signature) {
    throw new Error("Release attestation must contain a canonical 64-byte Ed25519 signature.");
  }

  let publicKey;
  try {
    publicKey = createPublicKey(trustedPublicKeyPem);
  } catch {
    throw new Error("Trusted release public key cannot be parsed.");
  }
  if (publicKey.asymmetricKeyType !== "ed25519") {
    throw new Error("Trusted release public key must use Ed25519.");
  }

  const message = createReleaseAttestationMessage(provenanceBytes, provenance.sourceRevision);
  if (!verifySignature(null, message, publicKey, signature)) {
    throw new Error("Release provenance Ed25519 signature verification failed.");
  }

  return Object.freeze({
    trustStatus: "SIGNED_RELEASE_VERIFIED",
    externallyAnchored: true,
    keyId: attestation.keyId,
    provenanceSha256: actualDigest,
    sourceRevision: provenance.sourceRevision,
  });
}
