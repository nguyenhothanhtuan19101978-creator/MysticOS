import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";

const dist = resolve(process.cwd(), "dist");
const excluded = new Set(["mysticos-build-integrity.json", "mysticos-build-provenance.json"]);
const fail = message => { console.error("[build-integrity] FAIL:", message); process.exitCode = 1; };
const digest = bytes => "sha256:" + createHash("sha256").update(bytes).digest("hex");
const safe = value => typeof value === "string" && value.length > 0 &&
  !value.startsWith("/") && !value.includes("\\\\") &&
  !/^[A-Za-z]:/.test(value) && !value.split("/").some(part => !part || part === "." || part === "..");

async function inventory(directory, prefix = "") {
  const result = [];
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const relative = [prefix, entry.name].filter(Boolean).join("/");
    if (entry.isSymbolicLink()) throw new Error("Symbolic link in dist: " + relative);
    if (entry.isDirectory()) result.push(...await inventory(join(directory, entry.name), relative));
    else if (entry.isFile()) {
      if (!excluded.has(relative)) result.push(relative);
    } else throw new Error("Non-regular dist entry: " + relative);
  }
  return result;
}
try {
  const manifest = JSON.parse(await readFile(join(dist, "mysticos-build-integrity.json"), "utf8"));
  const expectedKeys = ["algorithm", "coverage", "files", "schemaVersion", "sourceRevision"];
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest) ||
      JSON.stringify(Object.keys(manifest).sort()) !== JSON.stringify(expectedKeys)) throw new Error("Manifest fields are invalid.");
  if (manifest.schemaVersion !== 2 || manifest.algorithm !== "sha256" ||
      typeof manifest.sourceRevision !== "string" || !/^[a-f0-9]{40,64}$/i.test(manifest.sourceRevision) ||
      !manifest.coverage || JSON.stringify(Object.keys(manifest.coverage).sort()) !== JSON.stringify(["excludes", "fileCount", "root"]) ||
      manifest.coverage.root !== "dist" ||
      JSON.stringify(manifest.coverage.excludes) !== JSON.stringify([...excluded].sort()) ||
      !Array.isArray(manifest.files) || manifest.files.length === 0 ||
      manifest.coverage.fileCount !== manifest.files.length) throw new Error("Manifest schema, coverage or source revision is invalid.");
  const seen = new Set();
  for (const entry of manifest.files) {
    if (!entry || JSON.stringify(Object.keys(entry).sort()) !== JSON.stringify(["bytes", "file", "hash"]) ||
        !safe(entry.file) || excluded.has(entry.file) ||
        typeof entry.hash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(entry.hash) ||
        !Number.isSafeInteger(entry.bytes) || entry.bytes < 0 || seen.has(entry.file)) throw new Error("Invalid or duplicate file entry.");
    seen.add(entry.file);
    const bytes = await readFile(join(dist, ...entry.file.split("/")));
    if (bytes.byteLength !== entry.bytes || digest(bytes) !== entry.hash) throw new Error("Integrity mismatch for " + entry.file);
  }
  const actual = await inventory(dist);
  if (actual.length !== seen.size || actual.some(file => !seen.has(file))) throw new Error("Manifest does not cover every file in dist.");
  console.log("[build-integrity] PASS: verified " + seen.size + " dist files; source revision " + manifest.sourceRevision);
} catch (error) { fail(error instanceof Error ? error.message : String(error)); }
