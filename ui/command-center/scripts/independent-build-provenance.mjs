import { createHash } from "node:crypto";

const PROVENANCE_TYPE = "mysticos-build-provenance-v1";
const INTEGRITY_FILE = "mysticos-build-integrity.json";
const BUILD_COMMAND = "npm run build";

function digest(bytes) {
  return "sha256:" + createHash("sha256").update(bytes).digest("hex");
}

function requireByteView(value, label) {
  if (!ArrayBuffer.isView(value) || value.BYTES_PER_ELEMENT !== 1 || value.byteLength === 0) {
    throw new Error(label + " must be non-empty bytes.");
  }
}

function requireExactKeys(value, expected, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(label + " must be an object.");
  }
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (actual.length !== wanted.length || actual.some((key, index) => key !== wanted[index])) {
    throw new Error(label + " contains missing or unexpected fields.");
  }
}

function requireRevision(value, label) {
  if (typeof value !== "string" || !/^[a-f0-9]{40,64}$/i.test(value)) {
    throw new Error(label + " must be a resolved Git revision.");
  }
}

export async function verifyIndependentBuildProvenance({
  provenance,
  integrityManifestBytes,
  integrityManifest,
  expectedSourceRevision,
  readAsset,
  listAssets,
}) {
  if (!provenance || typeof provenance !== "object" || Array.isArray(provenance) ||
      provenance.schemaVersion !== 1 || provenance.attestationType !== PROVENANCE_TYPE) {
    throw new Error("Unsupported provenance record.");
  }

  requireExactKeys(provenance, [
    "schemaVersion", "attestationType", "sourceRevision",
    "buildEnvironment", "buildCommand", "integrityManifest",
  ], "Provenance record");
  requireExactKeys(provenance.buildEnvironment,
    ["nodeVersion", "platform", "architecture"], "Provenance build environment");
  requireExactKeys(provenance.integrityManifest,
    ["file", "sha256", "verifiedAssetCount"], "Provenance integrity reference");

  requireRevision(expectedSourceRevision, "Expected source revision");
  requireRevision(provenance.sourceRevision, "Provenance source revision");
  if (provenance.sourceRevision !== expectedSourceRevision) {
    throw new Error("Provenance source revision does not match the checked-out revision.");
  }

  const environment = provenance.buildEnvironment;
  if (!environment || typeof environment !== "object" ||
      typeof environment.nodeVersion !== "string" || !/^v\d+\.\d+\.\d+/.test(environment.nodeVersion) ||
      typeof environment.platform !== "string" || !environment.platform.trim() ||
      typeof environment.architecture !== "string" || !environment.architecture.trim()) {
    throw new Error("Provenance build environment is invalid.");
  }
  if (provenance.buildCommand !== BUILD_COMMAND) {
    throw new Error("Provenance build command is not supported.");
  }

  const reference = provenance.integrityManifest;
  if (!reference || reference.file !== INTEGRITY_FILE ||
      typeof reference.sha256 !== "string" || !/^sha256:[a-f0-9]{64}$/.test(reference.sha256) ||
      !Number.isSafeInteger(reference.verifiedAssetCount) || reference.verifiedAssetCount < 1) {
    throw new Error("Provenance integrity-manifest reference is invalid.");
  }

  requireByteView(integrityManifestBytes, "Integrity manifest");
  if (digest(integrityManifestBytes) !== reference.sha256) {
    throw new Error("Integrity manifest byte digest does not match provenance.");
  }

  if (!integrityManifest || typeof integrityManifest !== "object" || Array.isArray(integrityManifest) ||
      integrityManifest.schemaVersion !== 1 || integrityManifest.algorithm !== "sha256" ||
      integrityManifest.sourceRevision !== provenance.sourceRevision ||
      !Array.isArray(integrityManifest.assets) ||
      integrityManifest.assets.length !== reference.verifiedAssetCount ||
      integrityManifest.assets.length === 0) {
    throw new Error("Integrity manifest metadata does not match provenance.");
  }
  if (typeof readAsset !== "function" || typeof listAssets !== "function") {
    throw new Error("Independent asset reader and inventory functions are required.");
  }

  const seen = new Set();
  for (const entry of integrityManifest.assets) {
    if (!entry || typeof entry.file !== "string" ||
        !/^assets\/[A-Za-z0-9._-]+\.(?:js|css)$/.test(entry.file) ||
        entry.file.includes("..") ||
        typeof entry.hash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(entry.hash) ||
        !Number.isSafeInteger(entry.bytes) || entry.bytes < 0) {
      throw new Error("Integrity manifest contains an invalid asset entry.");
    }
    if (seen.has(entry.file)) throw new Error("Integrity manifest contains a duplicate asset.");
    seen.add(entry.file);

    const assetBytes = await readAsset(entry.file);
    if (!ArrayBuffer.isView(assetBytes) || assetBytes.BYTES_PER_ELEMENT !== 1) {
      throw new Error("Asset reader did not return bytes for " + entry.file + ".");
    }
    if (assetBytes.byteLength !== entry.bytes || digest(assetBytes) !== entry.hash) {
      throw new Error("Independent asset verification failed for " + entry.file + ".");
    }
  }

  const emittedAssets = await listAssets();
  if (!Array.isArray(emittedAssets)) throw new Error("Emitted asset inventory is invalid.");
  const emitted = new Set();
  for (const file of emittedAssets) {
    if (typeof file !== "string" || !/^assets\/[A-Za-z0-9._-]+\.(?:js|css)$/.test(file) ||
        file.includes("..") || emitted.has(file)) {
      throw new Error("Emitted asset inventory contains an invalid or duplicate path.");
    }
    emitted.add(file);
  }
  if (emitted.size !== seen.size || [...emitted].some(file => !seen.has(file))) {
    throw new Error("Integrity manifest does not cover every emitted JavaScript and CSS asset.");
  }

  return Object.freeze({
    verified: true,
    sourceRevision: provenance.sourceRevision,
    verifiedAssetCount: seen.size,
    integrityManifestSha256: reference.sha256,
  });
}
