// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { injectMysticosReleaseMarker } from "./release-marker.mjs";
import { verifyIndependentBuildProvenance } from "./independent-build-provenance.mjs";

const sourceRevision = "a".repeat(40);
const releaseHtml = injectMysticosReleaseMarker(
  [
    "<!doctype html>",
    "<html><head><title>command-center</title></head>",
    "<body></body></html>",
  ].join(""),
  sourceRevision,
);
const indexBytes = new TextEncoder().encode(releaseHtml);
const digest = (bytes: Uint8Array) =>
  "sha256:" + createHash("sha256").update(bytes).digest("hex");
const integrityManifest = {
  schemaVersion: 2,
  algorithm: "sha256",
  sourceRevision,
  coverage: { root: "dist", fileCount: 1 },
  files: [
    {
      file: "index.html",
      hash: digest(indexBytes),
      bytes: indexBytes.byteLength,
    },
  ],
};
const integrityManifestBytes = new TextEncoder().encode(
  JSON.stringify(integrityManifest),
);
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
    sha256: digest(integrityManifestBytes),
    verifiedFileCount: 1,
  },
};

async function verifyIndex(bytes: Uint8Array) {
  return verifyIndependentBuildProvenance({
    provenance,
    integrityManifestBytes,
    integrityManifest,
    expectedSourceRevision: sourceRevision,
    readAsset: async (file: string) =>
      file === "index.html" ? bytes : undefined,
    listAssets: async () => ["index.html"],
  });
}

describe("release marker build-integrity binding", () => {
  it(
    "verifies index.html with the immutable release marker in the complete artifact inventory",
    async () => {
    const result = await verifyIndex(indexBytes);
    expect(result.verified).toBe(true);
    expect(result.verifiedFileCount).toBe(1);
    expect(releaseHtml).toContain(
      `<meta name="mysticos-release-id" content="${sourceRevision}" />`,
    );
  });

  it(
    "rejects a changed or removed release marker through the existing integrity verifier",
    async () => {
    const changedHtml = releaseHtml.replace(sourceRevision, "b".repeat(40));
    const changedBytes = new TextEncoder().encode(changedHtml);
    await expect(verifyIndex(changedBytes)).rejects.toThrow(
      /independent file verification failed/i,
    );
  });
});
