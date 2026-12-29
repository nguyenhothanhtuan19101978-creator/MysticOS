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
import { describe, expect, it, vi } from "vitest";
import {
  collectXSMBBackfill,
  collectXSMBLive,
  backfillXSMBArchivesOnly,
  runCollector,
  validateXSMBRecord,
  XOSOVN_DATE_URL,
  XOSOVN_LIVE_URL,
  XOSOVN_HISTORY_URL,
  XSMB_BACKFILL_DAYS,
  type XSMBTier,
} from "./xsmb-live-collector.js";

const tiers: Record<XSMBTier, string[]> = {
  db: ["00001"],
  g1: ["00002"],
  g2: ["00003", "00004"],
  g3: ["00005", "00006", "00007", "00008", "00009", "00010"],
  g4: ["0011", "0012", "0013", "0014"],
  g5: ["0015", "0016", "0017", "0018", "0019", "0020"],
  g6: ["021", "022", "023"],
  g7: ["24", "25", "26", "27"],
};

const today = "2026-12-27";

function providerDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function isoDate(value: string): string {
  const [day, month, year] = value.split("/");
  return `${year}-${month}-${day}`;
}

const record = (date: string, data: unknown = tiers) => ({
  date: providerDate(date),
  data,
});

const response = (data: unknown) =>
  ({ ok: true, status: 200, json: async () => ({ data }) }) as Response;

function archiveSnapshot(date: string, results: typeof tiers) {
  const canonical = JSON.stringify({ drawDate: date, results });
  return {
    schemaVersion: 1,
    source: "LIVE",
    provider: "XoSoVN",
    sourceUrl: `${XOSOVN_DATE_URL}?date=${encodeURIComponent(providerDate(date))}&limit=1`,
    drawDate: date,
    fetchedAt: "2026-12-30T12:00:00.000Z",
    contentHash: `sha256:${createHash("sha256").update(canonical).digest("hex")}`,
    resultCount: 27,
    results,
  };
}

function windowFetcher(
  overrides: ReadonlyMap<string, unknown> = new Map(),
): ReturnType<typeof vi.fn<typeof fetch>> {
  return vi.fn<typeof fetch>().mockImplementation(async (input) => {
    const url = new URL(String(input));

    if (url.toString() === XOSOVN_LIVE_URL) {
      const data = overrides.has("live")
        ? overrides.get("live")
        : [record("2026-12-30")];
      return response(data);
    }

    if (url.toString() === XOSOVN_HISTORY_URL) {
      return response(null);
    }

    const requestedDate = isoDate(url.searchParams.get("date") ?? "");
    const data = overrides.has(requestedDate)
      ? overrides.get(requestedDate)
      : [record(requestedDate)];
    return response(data);
  });
}

describe("XSMB live collector", () => {
  it("uses the provider's date-query endpoint", () => {
    expect(XOSOVN_DATE_URL).toBe(
      "https://api.xosovnm.net/api/lottery/region/mien-bac",
    );
  });

  it("validates exactly 8 tiers / 27 results and preserves leading zeroes", () => {
    const results = validateXSMBRecord(record(today), today);
    expect(Object.values(results).flat()).toHaveLength(27);
    expect(results.db[0]).toBe("00001");
    expect(results.g4[0]).toBe("0011");
    expect(results.g5[0]).toBe("0015");
    expect(results.g6[0]).toBe("021");
    expect(results.g7[3]).toBe("27");
  });

  it("normalizes integer API results and restores leading zeroes", () => {
    const numeric = {
      ...tiers,
      db: 1,
      g4: [6034, 12, 13, 14],
      g5: [7262, 3025, 4215, 331, 2308, 3957],
      g6: [629, 753, 998],
      g7: [7, 25, 26, 27],
    };
    const results = validateXSMBRecord(record(today, numeric), today);
    expect(results.db).toEqual(["00001"]);
    expect(results.g4).toEqual(["6034", "0012", "0013", "0014"]);
    expect(results.g5).toEqual([
      "7262",
      "3025",
      "4215",
      "0331",
      "2308",
      "3957",
    ]);
    expect(results.g6).toEqual(["629", "753", "998"]);
    expect(results.g7).toEqual(["07", "25", "26", "27"]);
    expect(Object.values(results).flat()).toHaveLength(27);
  });

  it("rejects negative, oversized, fractional and non-numeric prize values", () => {
    for (const value of [-1, 100000, 1.5, NaN, null, true]) {
      expect(() =>
        validateXSMBRecord(record(today, { ...tiers, db: value }), today),
      ).toThrow(/invalid \d-digit result/);
    }
  });

  it("rejects an impossible calendar draw date", () => {
    expect(() =>
      validateXSMBRecord({ date: "32/12/2026", data: tiers }, today),
    ).toThrow(/does not match/);
  });

  it("collects today's draw from the LIVE endpoint first", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(response([record(today)]));
    const snapshot = await collectXSMBLive({
      fetcher,
      now: new Date("2026-12-27T12:00:00.000Z"),
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(XOSOVN_LIVE_URL, expect.any(Object));
    expect(snapshot.drawDate).toBe(today);
    expect(snapshot.sourceUrl).toBe(XOSOVN_LIVE_URL);
  });

  it("falls back to the date-query endpoint when LIVE and history have no current record", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(response(null))
      .mockResolvedValueOnce(response(null))
      .mockResolvedValueOnce(response([record(today)]));

    const snapshot = await collectXSMBLive({
      fetcher,
      now: new Date("2026-12-27T12:00:00.000Z"),
    });

    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      XOSOVN_LIVE_URL,
      expect.any(Object),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      XOSOVN_HISTORY_URL,
      expect.any(Object),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      3,
      `${XOSOVN_DATE_URL}?date=27%2F12%2F2026&limit=1`,
      expect.any(Object),
    );
    expect(snapshot.sourceUrl).toContain("date=27%2F12%2F2026");
  });

  it("uses the historical date endpoint for the previous nine days and LIVE for today", async () => {
    const fetcher = windowFetcher();
    const backfill = await collectXSMBBackfill({
      fetcher,
      now: new Date("2026-12-30T12:00:00.000Z"),
    });

    expect(backfill.dates).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
      "2026-12-27",
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
    ]);
    expect(backfill.snapshots).toHaveLength(XSMB_BACKFILL_DAYS);
    expect(new Set(backfill.snapshots.map((item) => item.drawDate)).size).toBe(
      10,
    );
    expect(backfill.latest.drawDate).toBe("2026-12-30");
    expect(fetcher).toHaveBeenCalledTimes(10);

    const requestedUrls = fetcher.mock.calls.map(([input]) => String(input));
    expect(
      requestedUrls
        .slice(0, 9)
        .every((url) => url.startsWith(`${XOSOVN_DATE_URL}?date=`)),
    ).toBe(true);
    expect(requestedUrls[9]).toBe(XOSOVN_LIVE_URL);
  });

  it("rejects an unavailable current date instead of reporting a 9-day pass", async () => {
    const fetcher = windowFetcher(
      new Map([
        ["live", null],
        ["2026-12-30", null],
      ]),
    );

    await expect(
      collectXSMBBackfill({
        fetcher,
        now: new Date("2026-12-30T12:00:00.000Z"),
      }),
    ).rejects.toThrow(/0 matching record/);

    expect(fetcher).toHaveBeenCalledTimes(12);
  });

  it("rejects incomplete data and network failure", async () => {
    const incomplete = { ...tiers, g7: ["00024", "00025"] };
    expect(() => validateXSMBRecord(record(today, incomplete), today)).toThrow(
      /exactly 4/,
    );
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error("offline"));
    await expect(
      collectXSMBLive({
        fetcher,
        now: new Date("2026-12-27T12:00:00.000Z"),
      }),
    ).rejects.toThrow("offline");
  });

  it("rejects a non-empty g8 instead of silently remapping it", () => {
    expect(() =>
      validateXSMBRecord(record(today, { ...tiers, g8: ["12345"] }), today),
    ).toThrow(/g8/);
  });

  it("writes 10 create-only archives before updating the latest projection", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-backfill-"));
    const archiveDirectory = join(directory, "archive");
    const outputPath = join(directory, "xsmb-latest.json");
    const now = new Date("2026-12-30T12:00:00.000Z");
    try {
      const fetcher = windowFetcher();
      const latest = await runCollector({
        fetcher,
        now,
        archiveDirectory,
        outputPath,
      });
      const files = await readdir(archiveDirectory);
      expect(files).toHaveLength(10);
      expect(files).toContain("xsmb-2026-12-27.json");
      expect(latest.drawDate).toBe("2026-12-30");

      const primaryPath = join(archiveDirectory, "xsmb-2026-12-27.json");
      const originalArchive = await readFile(primaryPath, "utf8");
      const originalHash = createHash("sha256")
        .update(originalArchive)
        .digest("hex");

      await runCollector({
        fetcher: windowFetcher(),
        now,
        archiveDirectory,
        outputPath,
      });

      const rerunArchive = await readFile(primaryPath, "utf8");
      expect(createHash("sha256").update(rerunArchive).digest("hex")).toBe(
        originalHash,
      );
      expect(await readdir(archiveDirectory)).toHaveLength(10);

      const latestProjection = JSON.parse(
        await readFile(outputPath, "utf8"),
      ) as { drawDate: string; resultCount: number };
      expect(latestProjection.drawDate).toBe("2026-12-30");
      expect(latestProjection.resultCount).toBe(27);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("versions changed content without overwriting an existing date archive", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-version-"));
    const archiveDirectory = join(directory, "archive");
    const outputPath = join(directory, "xsmb-latest.json");
    const now = new Date("2026-12-30T12:00:00.000Z");
    const primaryPath = join(archiveDirectory, "xsmb-2026-12-27.json");
    try {
      await runCollector({
        fetcher: windowFetcher(),
        now,
        archiveDirectory,
        outputPath,
      });
      const originalArchive = await readFile(primaryPath, "utf8");
      const changedResults = { ...tiers, db: ["99999"] };
      const changedFetcher = windowFetcher(
        new Map([["2026-12-27", [record("2026-12-27", changedResults)]]]),
      );

      await runCollector({
        fetcher: changedFetcher,
        now,
        archiveDirectory,
        outputPath,
      });

      expect(await readFile(primaryPath, "utf8")).toBe(originalArchive);
      const files = await readdir(archiveDirectory);
      expect(
        files.filter((name) => name.startsWith("xsmb-2026-12-27-")),
      ).toHaveLength(1);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("does not update latest when an archive cannot be safely created", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-partial-"));
    const archiveDirectory = join(directory, "archive");
    const outputPath = join(directory, "xsmb-latest.json");
    try {
      await mkdir(archiveDirectory, { recursive: true });
      await mkdir(join(archiveDirectory, "xsmb-2026-12-26.json"));
      await expect(
        runCollector({
          fetcher: windowFetcher(),
          now: new Date("2026-12-30T12:00:00.000Z"),
          archiveDirectory,
          outputPath,
        }),
      ).rejects.toThrow();
      await expect(readFile(outputPath, "utf8")).rejects.toThrow();
      expect(await readdir(archiveDirectory)).toContain("xsmb-2026-12-26.json");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("backfills 30 completed dates without mutating latest, status, or existing matching archives", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-archive-only-"));
    const archiveDirectory = join(directory, "archive");
    const outputPath = join(directory, "xsmb-latest.json");
    const statusPath = join(directory, "xsmb-collector-status.json");
    const now = new Date("2026-12-30T12:00:00.000Z");
    try {
      await mkdir(archiveDirectory, { recursive: true });
      const existingPath = join(archiveDirectory, "xsmb-2026-12-27.json");
      const original = `${JSON.stringify(archiveSnapshot("2026-12-27", tiers), null, 2)}\n`;
      await writeFile(existingPath, original, "utf8");
      await writeFile(outputPath, "latest-preserve-me", "utf8");
      await writeFile(statusPath, "status-preserve-me", "utf8");

      const { report, reportPath } = await backfillXSMBArchivesOnly({
        fetcher: windowFetcher(),
        now,
        days: 30,
        archiveDirectory,
        reportDirectory: directory,
      });

      expect(report.requestedDates).toHaveLength(30);
      expect(report.created).toHaveLength(29);
      expect(report.unchanged).toHaveLength(1);
      expect(report.conflicts).toHaveLength(0);
      expect(report.unavailable).toHaveLength(0);
      expect(await readdir(archiveDirectory)).toHaveLength(30);
      expect(await readFile(existingPath, "utf8")).toBe(original);
      expect(await readFile(outputPath, "utf8")).toBe("latest-preserve-me");
      expect(await readFile(statusPath, "utf8")).toBe("status-preserve-me");
      expect(reportPath.startsWith(directory)).toBe(true);
      expect(JSON.parse(await readFile(reportPath, "utf8"))).toMatchObject({
        mode: "ARCHIVE_ONLY",
        provenance: "SINGLE_SOURCE_ARCHIVE",
      });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("records a legacy recovery archive conflict without creating a replacement or changing the archive", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-archive-conflict-"));
    const archiveDirectory = join(directory, "archive");
    const now = new Date("2026-12-30T12:00:00.000Z");
    try {
      await mkdir(archiveDirectory, { recursive: true });
      const date = "2026-12-27";
      const legacyResults = Object.fromEntries(
        Object.entries(tiers).map(([tier, values]) => [
          tier,
          values.map((value) => value.padStart(5, "0")),
        ]),
      ) as typeof tiers;
      const original = `${JSON.stringify(archiveSnapshot(date, legacyResults), null, 2)}\n`;
      const existingPath = join(archiveDirectory, `xsmb-${date}.json`);
      await writeFile(existingPath, original, "utf8");

      const { report } = await backfillXSMBArchivesOnly({
        fetcher: windowFetcher(),
        now,
        days: 10,
        archiveDirectory,
        reportDirectory: directory,
      });

      expect(report.conflicts).toHaveLength(1);
      expect(report.conflicts[0]).toMatchObject({
        drawDate: date,
        reason: "EXISTING_CONTENT_DIFFERS",
      });
      expect(await readFile(existingPath, "utf8")).toBe(original);
      expect(
        (await readdir(archiveDirectory)).filter((name) => name.includes(date)),
      ).toEqual([`xsmb-${date}.json`]);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("records unpublished dates and continues collecting the other completed dates", async () => {
    const directory = await mkdtemp(join(tmpdir(), "xsmb-archive-missing-"));
    const archiveDirectory = join(directory, "archive");
    try {
      const fetcher = windowFetcher(new Map([["2026-12-25", null]]));
      const { report } = await backfillXSMBArchivesOnly({
        fetcher,
        now: new Date("2026-12-30T12:00:00.000Z"),
        days: 10,
        archiveDirectory,
        reportDirectory: directory,
      });

      expect(report.unavailable).toHaveLength(1);
      expect(report.unavailable[0]?.drawDate).toBe("2026-12-25");
      expect(report.created).toHaveLength(9);
      expect(await readdir(archiveDirectory)).toHaveLength(9);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
