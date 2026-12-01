import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";

const dist = resolve(process.cwd(), "dist");
const manifestPath = join(dist, "mysticos-build-integrity.json");

function fail(message) {
  console.error("[build-integrity] FAIL:", message);
  process.exitCode = 1;
}

try {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest.schemaVersion !== 1 || manifest.algorithm !== "sha256" ||
      typeof manifest.sourceRevision !== "string" || !manifest.sourceRevision.trim() ||
      manifest.sourceRevision === "unresolved" ||
      !Array.isArray(manifest.assets) || manifest.assets.length === 0) {
    throw new Error("Manifest schema, source revision or required fields are invalid.");
  }

  const seen = new Set();
  for (const entry of manifest.assets) {
    if (!entry || typeof entry.file !== "string" || !/^assets\/[^/]+\.(?:js|css)$/.test(entry.file) ||
        !/^sha256:[a-f0-9]{64}$/.test(entry.hash) || !Number.isSafeInteger(entry.bytes) || entry.bytes < 0) {
      throw new Error("Invalid manifest asset entry.");
    }
    if (seen.has(entry.file)) throw new Error("Duplicate manifest asset: " + entry.file);
    seen.add(entry.file);
    const bytes = await readFile(join(dist, entry.file));
    const actualHash = "sha256:" + createHash("sha256").update(bytes).digest("hex");
    if (bytes.byteLength !== entry.bytes) throw new Error("Byte length mismatch for " + entry.file);
    if (actualHash !== entry.hash) throw new Error("SHA-256 mismatch for " + entry.file);
  }

  const assetsDir = join(dist, "assets");
  const emitted = (await readdir(assetsDir)).filter(file => /\.(?:js|css)$/.test(file)).map(file => "assets/" + file);
  if (emitted.length !== seen.size || emitted.some(file => !seen.has(file))) {
    throw new Error("Manifest does not cover every emitted JS/CSS asset.");
  }
  console.log("[build-integrity] PASS: verified " + seen.size + " assets; source revision " + manifest.sourceRevision);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
