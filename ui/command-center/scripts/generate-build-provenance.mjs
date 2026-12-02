import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  BUILD_INTEGRITY_FILE, BUILD_PROVENANCE_FILE, createBuildProvenance,
} from "./build-provenance.mjs";

const metadataDirectory = resolve(process.cwd(), "release-metadata");
await mkdir(metadataDirectory, { recursive: true });
const integrityBytes = await readFile(resolve(metadataDirectory, BUILD_INTEGRITY_FILE));
const integrityManifest = JSON.parse(integrityBytes.toString("utf8"));
const sourceRevision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();

const provenance = createBuildProvenance({
  sourceRevision,
  nodeVersion: process.version,
  platform: process.platform,
  architecture: process.arch,
  integrityManifestBytes: integrityBytes,
  integrityManifest,
});

await writeFile(resolve(metadataDirectory, BUILD_PROVENANCE_FILE), JSON.stringify(provenance, null, 2) + "\n", "utf8");
console.log("[build-provenance] GENERATED:", BUILD_PROVENANCE_FILE);
