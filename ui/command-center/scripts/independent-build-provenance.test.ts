import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyIndependentBuildProvenance } from "./independent-build-provenance.mjs";

const sourceRevision = "a".repeat(40);
const assetBytes = new TextEncoder().encode("independent fixture asset");
const assetHash = "sha256:" + createHash("sha256").update(assetBytes).digest("hex");
const integrityManifest = {
  schemaVersion: 2,
  algorithm: "sha256",
  sourceRevision,
  coverage: { root: "dist", excludes: ["mysticos-build-integrity.json", "mysticos-build-provenance.json"], fileCount: 2 },\n  files: [\n    { file: "assets/app.js", hash: assetHash, bytes: assetBytes.byteLength },\n    { file: "favicon.svg", hash: "sha256:" + "c".repeat(64), bytes: 8 },\n  ],
};
const integrityManifestBytes = new TextEncoder().encode(JSON.stringify(integrityManifest));
const manifestDigest = "sha256:" + createHash("sha256").update(integrityManifestBytes).digest("hex");

const provenance = {
  schemaVersion: 2,
  attestationType: "mysticos-build-provenance-v2",
  sourceRevision,
  buildEnvironment: { nodeVersion: "v24.18.0", platform: "win32", architecture: "x64" },
  buildCommand: "npm run build",
  integrityManifest: {
    file: "mysticos-build-integrity.json",
    sha256: manifestDigest,
    verifiedFileCount: 1,
  },
};

function verify(overrides = {}) {
  return verifyIndependentBuildProvenance({
    provenance,
    integrityManifestBytes,
    integrityManifest,
    expectedSourceRevision: sourceRevision,
    readAsset: async file => file === "assets/app.js" ? assetBytes : undefined,
    listAssets: async () => ["assets/app.js"],
    ...overrides,
  });
}

describe("independent build provenance verification", () => {
  it("independently verifies provenance, manifest bytes and emitted asset bytes", async () => {
    const result = await verify();
    expect(result.verified).toBe(true);
    expect(result.verifiedFileCount).toBe(1);
    expect(result.sourceRevision).toBe(sourceRevision);
  });

  it("rejects unexpected provenance fields", async () => {
    await expect(verify({
      provenance: { ...provenance, unsignedClaim: "trusted" },
    })).rejects.toThrow(/unexpected fields/i);
  });

  it("rejects checked-out source revision drift", async () => {
    await expect(verify({ expectedSourceRevision: "c".repeat(40) }))
      .rejects.toThrow(/source revision/i);
  });

  it("rejects modified integrity manifest bytes", async () => {
    const changed = new TextEncoder().encode(JSON.stringify({ ...integrityManifest, assets: [] }));
    await expect(verify({ integrityManifestBytes: changed }))
      .rejects.toThrow(/byte digest/i);
  });

  it("rejects integrity manifest metadata that disagrees with provenance", async () => {
    await expect(verify({
      integrityManifest: { ...integrityManifest, sourceRevision: "d".repeat(40) },
    })).rejects.toThrow(/metadata does not match/i);
  });

  it("rejects modified emitted asset bytes", async () => {
    await expect(verify({ readAsset: async () => new TextEncoder().encode("tampered") }))
      .rejects.toThrow(/asset verification failed/i);
  });

  it("rejects duplicate asset entries", async () => {
    const duplicate = { ...integrityManifest, assets: [...integrityManifest.files, ...integrityManifest.files] };
    const duplicateBytes = new TextEncoder().encode(JSON.stringify(duplicate));
    const duplicateDigest = "sha256:" + createHash("sha256").update(duplicateBytes).digest("hex");
    const duplicateProvenance = {
      ...provenance,
      integrityManifest: { ...provenance.integrityManifest, sha256: duplicateDigest, verifiedFileCount: 2 },
    };
    await expect(verify({
      provenance: duplicateProvenance,
      integrityManifestBytes: duplicateBytes,
      integrityManifest: duplicate,
    })).rejects.toThrow(/duplicate asset/i);
  });

  it("rejects unsafe asset paths", async () => {
    const unsafe = {
      ...integrityManifest,
      assets: [{ ...integrityManifest.files[0], file: "../outside.js" }],
    };
    const unsafeBytes = new TextEncoder().encode(JSON.stringify(unsafe));
    const unsafeDigest = "sha256:" + createHash("sha256").update(unsafeBytes).digest("hex");
    await expect(verify({
      provenance: {
        ...provenance,
        integrityManifest: { ...provenance.integrityManifest, sha256: unsafeDigest },
      },
      integrityManifestBytes: unsafeBytes,
      integrityManifest: unsafe,
    })).rejects.toThrow(/invalid asset entry/i);
  });

  it("rejects emitted assets omitted from the integrity manifest", async () => {
    await expect(verify({
      listAssets: async () => ["assets/app.js", "favicon.svg", "assets/extra.css"],
    })).rejects.toThrow(/does not cover every emitted/i);
  });

  it("rejects unsupported build command metadata", async () => {
    await expect(verify({ provenance: { ...provenance, buildCommand: "untrusted command" } }))
      .rejects.toThrow(/build command/i);
  });

  it("rejects malformed build environment metadata", async () => {
    await expect(verify({
      provenance: { ...provenance, buildEnvironment: { nodeVersion: "unknown", platform: "", architecture: "x64" } },
    })).rejects.toThrow(/environment/i);
  });
});
