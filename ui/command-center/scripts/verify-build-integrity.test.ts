// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";

const digest = (bytes: Uint8Array) =>
  "sha256:" + createHash("sha256").update(bytes).digest("hex");

const payload = {
  "assets/app.js": new TextEncoder().encode("fixture asset"),
  "favicon.svg": new TextEncoder().encode("<svg/>"),
  "icons.svg": new TextEncoder().encode("<svg id='icons'/>"),
};

function makeManifest(files = payload) {
  const entries = Object.entries(files)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([file, bytes]) => ({
      file,
      hash: digest(bytes),
      bytes: bytes.byteLength,
    }));

  return {
    schemaVersion: 2,
    algorithm: "sha256",
    sourceRevision: "a".repeat(40),
    coverage: { root: "dist", fileCount: entries.length },
    files: entries,
  };
}

function verifyManifest(
  manifest: ReturnType<typeof makeManifest>,
  actual: Record<string, Uint8Array>,
) {
  if (
    manifest.schemaVersion !== 2 ||
    manifest.algorithm !== "sha256" ||
    manifest.coverage.root !== "dist"
  ) {
    throw new Error("Invalid manifest.");
  }

  if (manifest.coverage.fileCount !== manifest.files.length) {
    throw new Error("Invalid coverage.");
  }

  const seen = new Set<string>();
  for (const entry of manifest.files) {
    if (
      !entry.file ||
      entry.file.startsWith("/") ||
      entry.file.includes("\\") ||
      entry.file
        .split("/")
        .some((part) => !part || part === "." || part === "..")
    ) {
      throw new Error("Invalid path.");
    }

    if (seen.has(entry.file)) throw new Error("Duplicate file.");
    seen.add(entry.file);

    const bytes = actual[entry.file];
    if (!bytes) throw new Error("Missing file.");
    if (bytes.byteLength !== entry.bytes || digest(bytes) !== entry.hash) {
      throw new Error("Integrity mismatch.");
    }
  }

  const inventory = Object.keys(actual).sort();
  if (
    inventory.length !== seen.size ||
    inventory.some((file) => !seen.has(file))
  ) {
    throw new Error("Incomplete dist coverage.");
  }
}

describe("build artifact integrity manifest v2", () => {
  it("covers every nested and static dist file", () => {
    expect(() => verifyManifest(makeManifest(), payload)).not.toThrow();
  });

  it("rejects changed file bytes", () => {
    expect(() =>
      verifyManifest(makeManifest(), {
        ...payload,
        "favicon.svg": new TextEncoder().encode("tampered"),
      }),
    ).toThrow(/integrity/i);
  });

  it("rejects missing files", () => {
    const files = { ...payload };
    delete (files as Record<string, Uint8Array>)["icons.svg"];
    expect(() => verifyManifest(makeManifest(), files)).toThrow(
      /missing|coverage/i,
    );
  });

  it("rejects unlisted files of any extension", () => {
    expect(() =>
      verifyManifest(makeManifest(), {
        ...payload,
        "robots.txt": new TextEncoder().encode("extra"),
      }),
    ).toThrow(/coverage/i);
  });

  it("rejects duplicate entries", () => {
    const manifest = makeManifest();
    manifest.files.push(manifest.files[0]);
    manifest.coverage.fileCount = manifest.files.length;

    expect(() => verifyManifest(manifest, payload)).toThrow(/duplicate/i);
  });
});
