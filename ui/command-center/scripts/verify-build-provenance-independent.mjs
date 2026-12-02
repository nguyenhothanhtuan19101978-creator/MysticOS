import { execFileSync } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { verifyIndependentBuildProvenance } from "./independent-build-provenance.mjs";

const dist = resolve(process.cwd(), "dist");
const excluded = new Set(["mysticos-build-integrity.json", "mysticos-build-provenance.json"]);
async function listDistFiles(directory = dist, prefix = "") {
  const result = [];
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const relative = [prefix, entry.name].filter(Boolean).join("/");
    if (entry.isSymbolicLink()) throw new Error("Symbolic link in dist: " + relative);
    if (entry.isDirectory()) result.push(...await listDistFiles(join(directory, entry.name), relative));
    else if (entry.isFile() && !excluded.has(relative)) result.push(relative);
    else if (!entry.isFile()) throw new Error("Non-regular file in dist: " + relative);
  }
  return result;
}
try {
  const provenance = JSON.parse(await readFile(resolve(dist, "mysticos-build-provenance.json"), "utf8"));
  const integrityManifestBytes = await readFile(resolve(dist, "mysticos-build-integrity.json"));
  const integrityManifest = JSON.parse(integrityManifestBytes.toString("utf8"));
  const expectedSourceRevision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const result = await verifyIndependentBuildProvenance({
    provenance, integrityManifestBytes, integrityManifest, expectedSourceRevision,
    readAsset: file => readFile(resolve(dist, ...file.split("/"))),
    listAssets: () => listDistFiles(),
  });
  console.log("[build-provenance-independent] PASS: independently verified " +
    result.verifiedFileCount + " dist files; source revision " + result.sourceRevision);
} catch (error) {
  console.error("[build-provenance-independent] FAIL:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
