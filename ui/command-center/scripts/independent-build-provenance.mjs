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

  if (!integrityManifest || typeof integrityManifest !== "object" ||
      integrityManifest.schemaVersion !== 1 || integrityManifest.algorithm !== "sha256" ||
      integrityManifest.sourceRevision !== provenance.sourceRevision ||
      !Array.isArray(integrityManifest.assets) ||
      integrityManifest.assets.length !== reference.verifiedAssetCount ||
      integrityManifest.assets.length === 0) {
    throw new Error("Integrity manifest metadata does not match provenance.");
  }
  if (typeof readAsset !== "function" || typeof listAssets !== "function") {\n    throw new Error("Independent asset reader and inventory functions are required.");\n  }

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

  return Object.freeze({
    verified: true,
    sourceRevision: provenance.sourceRevision,
    verifiedAssetCount: seen.size,
    integrityManifestSha256: reference.sha256,
  });
}
