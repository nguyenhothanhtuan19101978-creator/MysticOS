import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  BUILD_INTEGRITY_FILE, BUILD_PROVENANCE_FILE, verifyBuildProvenance,
} from "./build-provenance.mjs";

const metadataDirectory = resolve(process.cwd(), "release-metadata");

try {
  const provenance = JSON.parse(await readFile(resolve(metadataDirectory, BUILD_PROVENANCE_FILE), "utf8"));
  const integrityBytes = await readFile(resolve(metadataDirectory, BUILD_INTEGRITY_FILE));
  const integrityManifest = JSON.parse(integrityBytes.toString("utf8"));
  const sourceRevision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();

  verifyBuildProvenance(provenance, integrityBytes, integrityManifest, sourceRevision);
  console.log("[build-provenance] PASS: source revision, build environment and integrity manifest bound; " +
    integrityManifest.files.length + " dist files; " + sourceRevision);
} catch (error) {
  console.error("[build-provenance] FAIL:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
