import { createHash, webcrypto } from "node:crypto";
import { TextEncoder } from "node:util";
import {
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { exportXSMBArchiveResearchArtifact } from "./export-xsmb-archive-research-artifact.js";
const results = {
  db: ["91568"],
  g1: ["24081"],
  g2: ["34274", "77041"],
  g3: ["18696", "76590", "10001", "20002", "30003", "40004"],
  g4: ["6034", "3027", "1234", "5678"],
  g5: ["7262", "3025", "4215", "0331", "2308", "3957"],
  g6: ["629", "753", "998"],
  g7: ["07", "39", "12", "45"],
};
const sha = (v: string | Buffer) =>
  "sha256:" + createHash("sha256").update(v).digest("hex");
function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  const object = value as Record<string, unknown>;
  return (
    "{" +
    Object.keys(object)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + canonical(object[k]))
      .join(",") +
    "}"
  );
}
async function makeArchive(root: string) {
  const archiveDirectory = join(root, "archive");
  await mkdir(archiveDirectory, { recursive: true });
  const date = "2026-12-30";
  const snapshot = {
    schemaVersion: 1,
    source: "LIVE",
    provider: "XoSoVN",
    sourceUrl:
      "https://api.xosovnm.net/api/lottery/region/mien-bac?date=30%2F12%2F2026&limit=1",
    drawDate: date,
    fetchedAt: date + "T20:00:00.000Z",
    contentHash: sha(JSON.stringify({ drawDate: date, results })),
    resultCount: 27,
    results,
  };
  const archivePath = join(archiveDirectory, "xsmb-" + date + ".json");
  const bytes = Buffer.from(JSON.stringify(snapshot, null, 2) + "\n");
  await writeFile(archivePath, bytes);
  return { archiveDirectory, archivePath, bytes };
}
describe("XSMB archive research artifact exporter", () => {
  const roots: string[] = [];
  beforeEach(() => {
    vi.stubGlobal("crypto", webcrypto);
    vi.stubGlobal("TextEncoder", TextEncoder);
  });
  afterEach(async () => {
    vi.unstubAllGlobals();
    await Promise.all(
      roots.splice(0).map((p) => rm(p, { recursive: true, force: true })),
    );
  });
  async function root() {
    const p = await mkdtemp(join(tmpdir(), "xsmb-export-test-"));
    roots.push(p);
    return p;
  }
  it("writes a hash-bound artifact outside the archive without changing archive bytes", async () => {
    const base = await root();
    const { archiveDirectory, archivePath, bytes } = await makeArchive(base);
    const outputDirectory = join(base, "artifacts");
    const result = await exportXSMBArchiveResearchArtifact({
      archiveDirectory,
      outputDirectory,
    });
    expect(result.outputPath.startsWith(outputDirectory)).toBe(true);
    expect(result.artifact).toMatchObject({
      artifactSchemaVersion: 1,
      artifactKind: "XSMB_ARCHIVE_RESEARCH_ARTIFACT",
      archiveDiscoveredFileCount: 1,
      archiveValidRecordCount: 1,
      archiveQuarantinedRecordCount: 0,
      evidenceManifestHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/),
    });
    const { artifactHash, ...payload } = result.artifact;
    expect(artifactHash).toBe(sha(canonical(payload)));
    expect(result.artifact.dataset).toMatchObject({
      recordCount: 1,
      resultCount: 27,
      provenance: "SINGLE_SOURCE_ARCHIVE",
      productionConsensusEligible: false,
    });
    expect(result.artifact.research).toMatchObject({
      productionConsensusEligible: false,
      hmm: { status: "NOT_RUN_REGISTRY_UNAVAILABLE" },
    });
    expect(JSON.parse(await readFile(result.outputPath, "utf8"))).toEqual(
      result.artifact,
    );
    expect(await readFile(archivePath)).toEqual(bytes);
    expect(await readdir(archiveDirectory)).toEqual(["xsmb-2026-12-30.json"]);
  });
  it("rejects an output directory nested inside the immutable archive", async () => {
    const base = await root();
    const { archiveDirectory, archivePath, bytes } = await makeArchive(base);
    await expect(
      exportXSMBArchiveResearchArtifact({
        archiveDirectory,
        outputDirectory: join(archiveDirectory, "artifacts"),
      }),
    ).rejects.toThrow(/separate directory trees/i);
    expect(await readFile(archivePath)).toEqual(bytes);
    expect(await readdir(archiveDirectory)).toEqual(["xsmb-2026-12-30.json"]);
  });
  it("rejects an output directory that contains the archive", async () => {
    const base = await root();
    const { archiveDirectory, archivePath, bytes } = await makeArchive(base);
    await expect(
      exportXSMBArchiveResearchArtifact({
        archiveDirectory,
        outputDirectory: base,
      }),
    ).rejects.toThrow(/separate directory trees/i);
    expect(await readFile(archivePath)).toEqual(bytes);
  });
  it("refuses to export an empty or wholly invalid archive", async () => {
    const base = await root();
    const archiveDirectory = join(base, "archive");
    await mkdir(archiveDirectory);
    await expect(
      exportXSMBArchiveResearchArtifact({
        archiveDirectory,
        outputDirectory: join(base, "artifacts"),
      }),
    ).rejects.toThrow(/no valid XSMB archive records/i);
  });
});
