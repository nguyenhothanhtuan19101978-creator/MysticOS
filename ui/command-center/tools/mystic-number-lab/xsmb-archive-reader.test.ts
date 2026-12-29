import { createHash } from "node:crypto";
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
import { describe, expect, it } from "vitest";
import {
  createXSMBArchiveEvidenceManifest,
  readXSMBArchiveHistory,
  verifyXSMBArchiveEvidenceManifest,
} from "./xsmb-archive-reader.js";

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

function sha256(value: string | Buffer): string {
  return "sha256:" + createHash("sha256").update(value).digest("hex");
}

function snapshot(date: string, values = results) {
  return {
    schemaVersion: 1,
    source: "LIVE",
    provider: "XoSoVN",
    sourceUrl:
      "https://api.xosovnm.net/api/lottery/region/mien-bac?date=30%2F12%2F2026&limit=1",
    drawDate: date,
    fetchedAt: "2026-12-30T00:00:00.000Z",
    contentHash: sha256(JSON.stringify({ drawDate: date, results: values })),
    resultCount: 27,
    results: values,
  };
}

async function writeArchive(
  directory: string,
  date: string,
  values = results,
): Promise<{ readonly path: string; readonly bytes: Buffer }> {
  const filePath = join(directory, "xsmb-" + date + ".json");
  const bytes = Buffer.from(JSON.stringify(snapshot(date, values), null, 2) + "\n");
  await writeFile(filePath, bytes);
  return { path: filePath, bytes };
}

describe("XSMB archive reader and evidence manifest", () => {
  it("accepts valid UTC timestamps with sub-millisecond precision in legacy archives", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-reader-timestamp-"));
    const archiveDirectory = join(directory, "archive");
    try {
      await mkdir(archiveDirectory);
      const written = await writeArchive(archiveDirectory, "2026-12-27");
      const archive = JSON.parse((await readFile(written.path)).toString("utf8"));
      archive.fetchedAt = "2026-12-27T21:55:14.9514129Z";
      await writeFile(written.path, JSON.stringify(archive));

      const result = await readXSMBArchiveHistory({ archiveDirectory });
      expect(result.records).toHaveLength(1);
      expect(result.quarantined).toHaveLength(0);
      expect(result.records[0]?.fetchedAt).toBe(
        "2026-12-27T21:55:14.9514129Z",
      );
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("verifies standard archives and calculates the file hash from exact bytes", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-reader-standard-"));
    const archiveDirectory = join(directory, "archive");
    try {
      await mkdir(archiveDirectory);
      const written = await writeArchive(archiveDirectory, "2026-12-30");
      const result = await readXSMBArchiveHistory({ archiveDirectory });

      expect(result.discoveredFileCount).toBe(1);
      expect(result.records).toHaveLength(1);
      expect(result.quarantined).toHaveLength(0);
      expect(result.records[0]?.format).toBe("STANDARD");
      expect(result.records[0]?.archiveFileHash).toBe(sha256(written.bytes));
      expect(result.records[0]?.contentHash).toBe(
        snapshot("2026-12-30").contentHash,
      );
      expect(result.records[0]?.results).toEqual(results);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("normalizes legacy five-character recovery values in memory without changing the archive", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-reader-legacy-"));
    const archiveDirectory = join(directory, "archive");
    try {
      await mkdir(archiveDirectory);
      const legacyResults = Object.fromEntries(
        Object.entries(results).map(([tier, values]) => [
          tier,
          values.map((value) => value.padStart(5, "0")),
        ]),
      ) as typeof results;
      const written = await writeArchive(
        archiveDirectory,
        "2026-12-27",
        legacyResults,
      );
      const originalHash = sha256(await readFile(written.path));
      const result = await readXSMBArchiveHistory({ archiveDirectory });

      expect(result.records).toHaveLength(1);
      expect(result.records[0]?.format).toBe("RECOVERY_LEGACY");
      expect(result.records[0]?.sourceResults).toEqual(legacyResults);
      expect(result.records[0]?.results).toEqual(results);
      expect(result.records[0]?.normalizedContentHash).toBe(
        sha256(
          JSON.stringify({
            drawDate: "2026-12-27",
            results,
          }),
        ),
      );
      expect(sha256(await readFile(written.path))).toBe(originalHash);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("quarantines a hash mismatch instead of silently accepting it", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-reader-hash-"));
    const archiveDirectory = join(directory, "archive");
    try {
      await mkdir(archiveDirectory);
      const written = await writeArchive(archiveDirectory, "2026-12-30");
      const damaged = JSON.parse((await readFile(written.path)).toString("utf8"));
      damaged.results.db = ["99999"];
      await writeFile(written.path, JSON.stringify(damaged));

      const result = await readXSMBArchiveHistory({ archiveDirectory });
      expect(result.records).toHaveLength(0);
      expect(result.quarantined).toHaveLength(1);
      expect(result.quarantined[0]?.reason).toBe(
        "ARCHIVE_CONTENT_HASH_MISMATCH",
      );
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("writes a separate hash-bound manifest and explicitly blocks Production Consensus", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-reader-manifest-"));
    const archiveDirectory = join(directory, "archive");
    const manifestDirectory = join(directory, "evidence-manifests");
    try {
      await mkdir(archiveDirectory);
      await writeArchive(archiveDirectory, "2026-12-29");
      await writeArchive(archiveDirectory, "2026-12-30");

      const { manifest, manifestPath } =
        await createXSMBArchiveEvidenceManifest({
          archiveDirectory,
          manifestDirectory,
          now: new Date("2026-12-31T00:00:00.000Z"),
        });

      expect(verifyXSMBArchiveEvidenceManifest(manifest)).toBe(true);
      expect(manifest.entries).toHaveLength(2);
      expect(manifest.provenance).toBe("SINGLE_SOURCE_ARCHIVE");
      expect(manifest.productionConsensusEligible).toBe(false);
      expect(manifest.observedUpstreamOrigins).toEqual([
        "https://api.xosovnm.net",
      ]);
      expect(manifest.entries[0]?.upstreamOriginEvidence).toBe(
        "OBSERVED_FROM_SOURCE_URL",
      );
      expect(manifest.entries[0]?.projectionVersion).toBe(
        "xsmb-two-digit-last-two-v1",
      );
      expect(manifestPath.startsWith(manifestDirectory)).toBe(true);
      expect(await readdir(archiveDirectory)).toEqual([
        "xsmb-2026-12-29.json",
        "xsmb-2026-12-30.json",
      ]);
      const persisted = JSON.parse(await readFile(manifestPath, "utf8"));
      expect(verifyXSMBArchiveEvidenceManifest(persisted)).toBe(true);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("refuses to write evidence manifests inside the immutable archive directory", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-reader-manifest-path-"));
    const archiveDirectory = join(directory, "archive");
    try {
      await mkdir(archiveDirectory);
      await writeArchive(archiveDirectory, "2026-12-30");
      await expect(
        createXSMBArchiveEvidenceManifest({
          archiveDirectory,
          manifestDirectory: join(archiveDirectory, "evidence-manifests"),
        }),
      ).rejects.toThrow(/outside the immutable archive directory/);
      expect(await readdir(archiveDirectory)).toEqual([
        "xsmb-2026-12-30.json",
      ]);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("quarantines every valid file when multiple archive files claim the same draw date", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-reader-duplicate-"));
    const archiveDirectory = join(directory, "archive");
    try {
      await mkdir(archiveDirectory);
      await writeArchive(archiveDirectory, "2026-12-30");
      await writeArchive(archiveDirectory, "2026-12-31");
      const duplicate = snapshot("2026-12-30");
      await writeFile(
        join(
          archiveDirectory,
          "xsmb-2026-12-30-" +
            duplicate.contentHash.slice("sha256:".length) +
            ".json",
        ),
        JSON.stringify(duplicate),
      );

      const result = await readXSMBArchiveHistory({ archiveDirectory });
      expect(result.records.map((item) => item.drawDate)).toEqual([
        "2026-12-31",
      ]);
      expect(
        result.quarantined.filter(
          (item) => item.reason === "DUPLICATE_DRAW_DATE",
        ),
      ).toHaveLength(2);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
