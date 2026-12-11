// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  createBuildProvenance,
  sha256,
  verifyBuildProvenance,
} from "./build-provenance.mjs";

const sourceRevision = "a".repeat(40);
const integrityManifest = {
  schemaVersion: 2,
  algorithm: "sha256",
  sourceRevision,
  coverage: {
    root: "dist",
    excludes: [
      "mysticos-build-integrity.json",
      "mysticos-build-provenance.json",
    ],
    fileCount: 2,
  },
  files: [
    { file: "assets/app.js", hash: "sha256:" + "b".repeat(64), bytes: 12 },
    { file: "favicon.svg", hash: "sha256:" + "c".repeat(64), bytes: 8 },
  ],
};
const integrityManifestBytes = new TextEncoder().encode(
  JSON.stringify(integrityManifest),
);

function createFixture() {
  return createBuildProvenance({
    sourceRevision,
    nodeVersion: "v24.18.0",
    platform: "win32",
    architecture: "x64",
    integrityManifestBytes,
    integrityManifest,
  });
}

describe("build provenance attestation v2", () => {
  it("creates a record bound to the complete integrity manifest", () => {
    const provenance = createFixture();
    expect(provenance.schemaVersion).toBe(2);
    expect(provenance.attestationType).toBe("mysticos-build-provenance-v2");
    expect(provenance.integrityManifest.sha256).toBe(
      sha256(integrityManifestBytes),
    );
    expect(provenance.integrityManifest.verifiedFileCount).toBe(2);
  });
  it("verifies matching source revision and integrity manifest", () => {
    expect(() =>
      verifyBuildProvenance(
        createFixture(),
        integrityManifestBytes,
        integrityManifest,
        sourceRevision,
      ),
    ).not.toThrow();
  });
  it("rejects a changed integrity manifest", () => {
    const changed = new TextEncoder().encode(
      JSON.stringify({ ...integrityManifest, files: [] }),
    );
    expect(() =>
      verifyBuildProvenance(
        createFixture(),
        changed,
        integrityManifest,
        sourceRevision,
      ),
    ).toThrow(/digest mismatch/i);
  });
  it("rejects source revision drift", () => {
    expect(() =>
      verifyBuildProvenance(
        createFixture(),
        integrityManifestBytes,
        integrityManifest,
        "c".repeat(40),
      ),
    ).toThrow(/source revision mismatch/i);
  });
  it("rejects disagreement with the integrity manifest", () => {
    const altered = { ...integrityManifest, sourceRevision: "d".repeat(40) };
    expect(() =>
      verifyBuildProvenance(
        createFixture(),
        integrityManifestBytes,
        altered,
        sourceRevision,
      ),
    ).toThrow(/does not match/i);
  });
  it("rejects unresolved source revisions", () => {
    expect(() =>
      createBuildProvenance({
        sourceRevision: "unresolved",
        nodeVersion: "v24.18.0",
        platform: "win32",
        architecture: "x64",
        integrityManifestBytes,
        integrityManifest,
      }),
    ).toThrow(/resolved Git source revision/i);
  });
  it("rejects unsupported build command metadata", () => {
    expect(() =>
      createBuildProvenance({
        sourceRevision,
        nodeVersion: "v24.18.0",
        platform: "win32",
        architecture: "x64",
        integrityManifestBytes,
        integrityManifest,
        buildCommand: "custom command",
      }),
    ).toThrow(/unexpected build command/i);
  });
});
