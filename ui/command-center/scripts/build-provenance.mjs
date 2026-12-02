import { createHash } from "node:crypto";

export const BUILD_PROVENANCE_FILE = "mysticos-build-provenance.json";
export const BUILD_INTEGRITY_FILE = "mysticos-build-integrity.json";

export function sha256(bytes) {
  return "sha256:" + createHash("sha256").update(bytes).digest("hex");
}

export function createBuildProvenance({
  sourceRevision, nodeVersion, platform, architecture, integrityManifestBytes,
  integrityManifest, buildCommand = "npm run build",
}) {
  if (typeof sourceRevision !== "string" || !/^[a-f0-9]{40,64}$/i.test(sourceRevision)) {
    throw new Error("A resolved Git source revision is required.");
  }
  if (typeof nodeVersion !== "string" || !/^v\\d+\\.\\d+\\.\\d+/.test(nodeVersion)) {
    throw new Error("A valid Node.js version is required.");
  }
  if (typeof platform !== "string" || !platform.trim() ||
      typeof architecture !== "string" || !architecture.trim()) {
    throw new Error("Build platform and architecture are required.");
  }
  if (!integrityManifest || integrityManifest.schemaVersion !== 2 ||
      integrityManifest.algorithm !== "sha256" || integrityManifest.sourceRevision !== sourceRevision ||
      !Array.isArray(integrityManifest.files) || integrityManifest.files.length === 0) {
    throw new Error("A matching schema v2 build integrity manifest is required.");
  }
  if (!ArrayBuffer.isView(integrityManifestBytes) || integrityManifestBytes.BYTES_PER_ELEMENT !== 1 || integrityManifestBytes.byteLength === 0) {
    throw new Error("Build integrity manifest bytes are required.");
  }
  if (buildCommand !== "npm run build") throw new Error("Unexpected build command.");

  return Object.freeze({
    schemaVersion: 2,
    attestationType: "mysticos-build-provenance-v2",
    sourceRevision,
    buildEnvironment: Object.freeze({ nodeVersion, platform, architecture }),
    buildCommand,
    integrityManifest: Object.freeze({
      file: BUILD_INTEGRITY_FILE,
      sha256: sha256(integrityManifestBytes),
      verifiedFileCount: integrityManifest.files.length,
    }),
  });
}

export function verifyBuildProvenance(provenance, integrityManifestBytes, integrityManifest, expectedSourceRevision) {
  if (!provenance || typeof provenance !== "object" ||
      provenance.schemaVersion !== 2 ||
      provenance.attestationType !== "mysticos-build-provenance-v2") {
    throw new Error("Unsupported build provenance schema.");
  }
  if (typeof provenance.sourceRevision !== "string" ||
      !/^[a-f0-9]{40,64}$/i.test(provenance.sourceRevision) ||
      provenance.sourceRevision !== expectedSourceRevision) {
    throw new Error("Build provenance source revision mismatch.");
  }
  const environment = provenance.buildEnvironment;
  if (!environment || typeof environment.nodeVersion !== "string" ||
      !/^v\\d+\\.\\d+\\.\\d+/.test(environment.nodeVersion) ||
      typeof environment.platform !== "string" || !environment.platform ||
      typeof environment.architecture !== "string" || !environment.architecture) {
    throw new Error("Invalid build environment metadata.");
  }
  if (provenance.buildCommand !== "npm run build") throw new Error("Invalid build command metadata.");
  const integrity = provenance.integrityManifest;
  if (!integrity || integrity.file !== BUILD_INTEGRITY_FILE ||
      typeof integrity.sha256 !== "string" || !/^sha256:[a-f0-9]{64}$/.test(integrity.sha256) ||
      !Number.isSafeInteger(integrity.verifiedFileCount) || integrity.verifiedFileCount < 1) {
    throw new Error("Invalid integrity manifest reference.");
  }
  if (!ArrayBuffer.isView(integrityManifestBytes) || integrityManifestBytes.BYTES_PER_ELEMENT !== 1 ||
      sha256(integrityManifestBytes) !== integrity.sha256) {
    throw new Error("Build integrity manifest digest mismatch.");
  }
  if (!integrityManifest || integrityManifest.schemaVersion !== 2 ||
      integrityManifest.algorithm !== "sha256" ||
      integrityManifest.sourceRevision !== provenance.sourceRevision ||
      !Array.isArray(integrityManifest.files) ||
      integrityManifest.files.length !== integrity.verifiedFileCount) {
    throw new Error("Build provenance does not match the integrity manifest.");
  }
  return true;
}
