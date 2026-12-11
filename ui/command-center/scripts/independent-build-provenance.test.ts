// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyIndependentBuildProvenance } from "./independent-build-provenance.mjs";

const sourceRevision = "a".repeat(40);
const appBytes = new TextEncoder().encode("independent fixture asset");
const faviconBytes = new TextEncoder().encode("favicon!");
const digest = (bytes) =>
  "sha256:" + createHash("sha256").update(bytes).digest("hex");
const integrityManifest = {
  schemaVersion: 2,
  algorithm: "sha256",
  sourceRevision,
  coverage: {
    root: "dist",
    fileCount: 2,
  },
  files: [
    {
      file: "assets/app.js",
      hash: digest(appBytes),
      bytes: appBytes.byteLength,
    },
    {
      file: "favicon.svg",
      hash: digest(faviconBytes),
      bytes: faviconBytes.byteLength,
    },
  ],
};
const integrityManifestBytes = new TextEncoder().encode(
  JSON.stringify(integrityManifest),
);
const manifestDigest = digest(integrityManifestBytes);
const provenance = {
  schemaVersion: 2,
  attestationType: "mysticos-build-provenance-v2",
  sourceRevision,
  buildEnvironment: {
    nodeVersion: "v24.18.0",
    platform: "win32",
    architecture: "x64",
  },
  buildCommand: "npm run build",
  integrityManifest: {
    file: "mysticos-build-integrity.json",
    sha256: manifestDigest,
    verifiedFileCount: 2,
  },
};
function verify(overrides = {}) {
  return verifyIndependentBuildProvenance({
    provenance,
    integrityManifestBytes,
    integrityManifest,
    expectedSourceRevision: sourceRevision,
    readAsset: async (file) =>
      file === "assets/app.js"
        ? appBytes
        : file === "favicon.svg"
          ? faviconBytes
          : undefined,
    listAssets: async () => ["assets/app.js", "favicon.svg"],
    ...overrides,
  });
}

describe("independent build provenance verification v2", () => {
  it("independently verifies every dist file, including static files", async () => {
    const result = await verify();
    expect(result.verified).toBe(true);
    expect(result.verifiedFileCount).toBe(2);
    expect(result.sourceRevision).toBe(sourceRevision);
  });
  it("rejects unexpected provenance fields", async () => {
    await expect(
      verify({ provenance: { ...provenance, unsignedClaim: "trusted" } }),
    ).rejects.toThrow(/unexpected fields/i);
  });
  it("rejects checked-out source revision drift", async () => {
    await expect(
      verify({ expectedSourceRevision: "c".repeat(40) }),
    ).rejects.toThrow(/source revision/i);
  });
  it("rejects modified integrity manifest bytes", async () => {
    const changed = new TextEncoder().encode(
      JSON.stringify({ ...integrityManifest, files: [] }),
    );
    await expect(verify({ integrityManifestBytes: changed })).rejects.toThrow(
      /byte digest/i,
    );
  });
  it("rejects integrity manifest metadata disagreement", async () => {
    await expect(
      verify({
        integrityManifest: {
          ...integrityManifest,
          sourceRevision: "d".repeat(40),
        },
      }),
    ).rejects.toThrow(/metadata does not match/i);
  });
  it("rejects modified emitted file bytes", async () => {
    await expect(
      verify({ readAsset: async () => new TextEncoder().encode("tampered") }),
    ).rejects.toThrow(/file verification failed/i);
  });
  it("rejects duplicate file entries", async () => {
    const duplicate = {
      ...integrityManifest,
      files: [...integrityManifest.files, integrityManifest.files[0]],
    };
    duplicate.coverage = { ...duplicate.coverage, fileCount: 3 };
    const bytes = new TextEncoder().encode(JSON.stringify(duplicate));
    await expect(
      verify({
        integrityManifestBytes: bytes,
        integrityManifest: duplicate,
        provenance: {
          ...provenance,
          integrityManifest: {
            ...provenance.integrityManifest,
            sha256: digest(bytes),
            verifiedFileCount: 3,
          },
        },
      }),
    ).rejects.toThrow(/duplicate file/i);
  });
  it("rejects unsafe file paths", async () => {
    const unsafe = {
      ...integrityManifest,
      files: [
        { ...integrityManifest.files[0], file: "../outside.js" },
        integrityManifest.files[1],
      ],
    };
    const bytes = new TextEncoder().encode(JSON.stringify(unsafe));
    await expect(
      verify({
        integrityManifestBytes: bytes,
        integrityManifest: unsafe,
        provenance: {
          ...provenance,
          integrityManifest: {
            ...provenance.integrityManifest,
            sha256: digest(bytes),
          },
        },
      }),
    ).rejects.toThrow(/invalid file entry/i);
  });
  it("rejects files omitted from the dist inventory", async () => {
    await expect(
      verify({
        listAssets: async () => ["assets/app.js", "favicon.svg", "robots.txt"],
      }),
    ).rejects.toThrow(/every file in dist/i);
  });
  it("rejects unsupported build command metadata", async () => {
    await expect(
      verify({
        provenance: { ...provenance, buildCommand: "untrusted command" },
      }),
    ).rejects.toThrow(/build command/i);
  });
  it("rejects malformed build environment metadata", async () => {
    await expect(
      verify({
        provenance: {
          ...provenance,
          buildEnvironment: {
            nodeVersion: "unknown",
            platform: "",
            architecture: "x64",
          },
        },
      }),
    ).rejects.toThrow(/environment/i);
  });
});
