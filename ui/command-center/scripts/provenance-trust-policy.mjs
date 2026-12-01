import { createHash } from "node:crypto";

function sha256(bytes) {
  return "sha256:" + createHash("sha256").update(bytes).digest("hex");
}

export function verifyProvenanceTrustAnchor({
  provenanceBytes,
  expectedSha256,
  requireTrusted = false,
}) {
  if (!ArrayBuffer.isView(provenanceBytes) ||
      provenanceBytes.BYTES_PER_ELEMENT !== 1 ||
      provenanceBytes.byteLength === 0) {
    throw new Error("Non-empty provenance bytes are required.");
  }

  let provenance;
  let serialized;
  try {
    serialized = Buffer.from(provenanceBytes).toString("utf8");
    provenance = JSON.parse(serialized);
  } catch {
    throw new Error("Provenance must contain valid UTF-8 JSON.");
  }

  const canonical = JSON.stringify(provenance, null, 2) + "\n";
  if (serialized !== canonical) {
    throw new Error("Provenance bytes are not in canonical generated format.");
  }

  if (expectedSha256 === undefined || expectedSha256 === null || expectedSha256 === "") {
    if (requireTrusted) {
      throw new Error("A trusted external provenance SHA-256 pin is required.");
    }
    return Object.freeze({
      trustStatus: "UNANCHORED",
      provenanceSha256: sha256(provenanceBytes),
      externallyAnchored: false,
    });
  }

  if (typeof expectedSha256 !== "string" ||
      !/^sha256:[a-f0-9]{64}$/.test(expectedSha256)) {
    throw new Error("Expected provenance pin must be sha256:<64 lowercase hex>.");
  }

  const actual = sha256(provenanceBytes);
  if (actual !== expectedSha256) {
    throw new Error("Provenance does not match the externally supplied SHA-256 pin.");
  }

  return Object.freeze({
    trustStatus: "TRUSTED_PIN_MATCH",
    provenanceSha256: actual,
    externallyAnchored: true,
  });
}
