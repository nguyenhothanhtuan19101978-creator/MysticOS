import { createHash } from "node:crypto";

const PROVENANCE_TYPE = "mysticos-build-provenance-v2";
const INTEGRITY_FILE = "mysticos-build-integrity.json";
const BUILD_COMMAND = "npm run build";
const EXCLUDED_FILES = ["mysticos-build-integrity.json", "mysticos-build-provenance.json"];
const SAFE_PATH = /^(?!\\/)(?![A-Za-z]:)(?!.*(?:^|\\/)\\.\\.?\\/)[A-Za-z0-9._@+/-]+$/;

function digest(bytes) {
  return "sha256:" + createHash("sha256").update(bytes).digest("hex");
}
function requireByteView(value, label) {
  if (!ArrayBuffer.isView(value) || value.BYTES_PER_ELEMENT !== 1 || value.byteLength === 0) throw new Error(label + " must be non-empty bytes.");
}
function requireExactKeys(value, expected, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(label + " must be an object.");
  const actual = Object.keys(value).sort(), wanted = [...expected].sort();
  if (actual.length !== wanted.length || actual.some((key, index) => key !== wanted[index])) throw new Error(label + " contains missing or unexpected fields.");
}
function requireRevision(value, label) {
  if (typeof value !== "string" || !/^[a-f0-9]{40,64}$/i.test(value)) throw new Error(label + " must be a resolved Git revision.");
}
function safePath(value) {
  return typeof value === "string" && value.length > 0 && SAFE_PATH.test(value) &&
    !value.includes("\\\\") && !value.split("/").some(part => !part || part === "." || part === "..");
}

export async function verifyIndependentBuildProvenance({
  provenance, integrityManifestBytes, integrityManifest, expectedSourceRevision, readAsset, listAssets,
}) {
  if (!provenance || typeof provenance !== "object" || Array.isArray(provenance) ||
      provenance.schemaVersion !== 2 || provenance.attestationType !== PROVENANCE_TYPE) throw new Error("Unsupported provenance record.");
  requireExactKeys(provenance, ["schemaVersion", "attestationType", "sourceRevision", "buildEnvironment", "buildCommand", "integrityManifest"], "Provenance record");
  requireExactKeys(provenance.buildEnvironment, ["nodeVersion", "platform", "architecture"], "Provenance build environment");
  requireExactKeys(provenance.integrityManifest, ["file", "sha256", "verifiedFileCount"], "Provenance integrity reference");
  requireRevision(expectedSourceRevision, "Expected source revision");
  requireRevision(provenance.sourceRevision, "Provenance source revision");
  if (provenance.sourceRevision !== expectedSourceRevision) throw new Error("Provenance source revision does not match the checked-out revision.");
  const environment = provenance.buildEnvironment;
  if (typeof environment.nodeVersion !== "string" || !/^v\\d+\\.\\d+\\.\\d+/.test(environment.nodeVersion) ||
      typeof environment.platform !== "string" || !environment.platform.trim() ||
      typeof environment.architecture !== "string" || !environment.architecture.trim()) throw new Error("Provenance build environment is invalid.");
  if (provenance.buildCommand !== BUILD_COMMAND) throw new Error("Provenance build command is not supported.");
  const reference = provenance.integrityManifest;
  if (reference.file !== INTEGRITY_FILE || typeof reference.sha256 !== "string" ||
      !/^sha256:[a-f0-9]{64}$/.test(reference.sha256) ||
      !Number.isSafeInteger(reference.verifiedFileCount) || reference.verifiedFileCount < 1) throw new Error("Provenance integrity-manifest reference is invalid.");
  requireByteView(integrityManifestBytes, "Integrity manifest");
  if (digest(integrityManifestBytes) !== reference.sha256) throw new Error("Integrity manifest byte digest does not match provenance.");
  requireExactKeys(integrityManifest, ["schemaVersion", "algorithm", "sourceRevision", "coverage", "files"], "Integrity manifest");
  requireExactKeys(integrityManifest.coverage, ["root", "excludes", "fileCount"], "Integrity coverage");
  if (integrityManifest.schemaVersion !== 2 || integrityManifest.algorithm !== "sha256" ||
      integrityManifest.sourceRevision !== provenance.sourceRevision ||
      integrityManifest.coverage.root !== "dist" ||
      JSON.stringify(integrityManifest.coverage.excludes) !== JSON.stringify([...EXCLUDED_FILES].sort()) ||
      !Array.isArray(integrityManifest.files) || integrityManifest.files.length === 0 ||
      integrityManifest.coverage.fileCount !== integrityManifest.files.length ||
      integrityManifest.files.length !== reference.verifiedFileCount) throw new Error("Integrity manifest metadata does not match provenance.");
  if (typeof readAsset !== "function" || typeof listAssets !== "function") throw new Error("Independent asset reader and inventory functions are required.");
  const seen = new Set();
  for (const entry of integrityManifest.files) {
    requireExactKeys(entry, ["file", "hash", "bytes"], "Integrity file entry");
    if (!safePath(entry.file) || EXCLUDED_FILES.includes(entry.file) ||
        typeof entry.hash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(entry.hash) ||
        !Number.isSafeInteger(entry.bytes) || entry.bytes < 0) throw new Error("Integrity manifest contains an invalid file entry.");
    if (seen.has(entry.file)) throw new Error("Integrity manifest contains a duplicate file.");
    seen.add(entry.file);
    const bytes = await readAsset(entry.file);
    if (!ArrayBuffer.isView(bytes) || bytes.BYTES_PER_ELEMENT !== 1) throw new Error("File reader did not return bytes for " + entry.file + ".");
    if (bytes.byteLength !== entry.bytes || digest(bytes) !== entry.hash) throw new Error("Independent file verification failed for " + entry.file + ".");
  }
  const inventory = await listAssets();
  if (!Array.isArray(inventory)) throw new Error("Dist file inventory is invalid.");
  const emitted = new Set();
  for (const file of inventory) {
    if (!safePath(file) || EXCLUDED_FILES.includes(file) || emitted.has(file)) throw new Error("Dist file inventory contains an invalid or duplicate path.");
    emitted.add(file);
  }
  if (emitted.size !== seen.size || [...emitted].some(file => !seen.has(file))) throw new Error("Integrity manifest does not cover every file in dist.");
  return Object.freeze({ verified: true, sourceRevision: provenance.sourceRevision, verifiedFileCount: seen.size, integrityManifestSha256: reference.sha256 });
}
