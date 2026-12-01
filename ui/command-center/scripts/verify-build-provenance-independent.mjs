import { execFileSync } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { verifyIndependentBuildProvenance } from "./independent-build-provenance.mjs";

const dist = resolve(process.cwd(), "dist");

try {
  const provenance = JSON.parse(await readFile(resolve(dist, "mysticos-build-provenance.json"), "utf8"));
  const integrityManifestBytes = await readFile(resolve(dist, "mysticos-build-integrity.json"));
  const integrityManifest = JSON.parse(integrityManifestBytes.toString("utf8"));
  const expectedSourceRevision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();

  const result = await verifyIndependentBuildProvenance({
    provenance,
    integrityManifestBytes,
    integrityManifest,
    expectedSourceRevision,
    readAsset: file => readFile(resolve(dist, file)),\n    listAssets: async () => (await readdir(resolve(dist, "assets")))\n      .filter(file => /\\.(?:js|css)$/.test(file))\n      .map(file => "assets/" + file),
  });

  console.log("[build-provenance-independent] PASS: independently verified " +
    result.verifiedAssetCount + " assets; source revision " + result.sourceRevision);
} catch (error) {
  console.error("[build-provenance-independent] FAIL:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
