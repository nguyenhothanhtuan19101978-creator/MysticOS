import { createHash } from "node:crypto";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

export const XOSOVN_LIVE_URL =
  "https://api.xosovnm.net/api/live/today?region=mien-bac";
export const XOSOVN_HISTORY_URL =
  "https://api.xosovnm.net/api/lottery/region/mien-bac?limit=10";
export const XSMB_TIERS = [
  "db",
  "g1",
  "g2",
  "g3",
  "g4",
  "g5",
  "g6",
  "g7",
] as const;
export const XSMB_TIER_COUNTS = [1, 1, 2, 6, 4, 6, 3, 4] as const;
export type XSMBTier = (typeof XSMB_TIERS)[number];
export type XSMBResults = Record<XSMBTier, readonly string[]>;

export interface XSMBLiveSnapshot {
  readonly schemaVersion: 1;
  readonly source: "LIVE";
  readonly provider: "XoSoVN";
  readonly sourceUrl: string;
  readonly drawDate: string;
  readonly fetchedAt: string;
  readonly contentHash: string;
  readonly resultCount: 27;
  readonly results: XSMBResults;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function vietnamDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function normalizeDrawDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
  if (match)
    return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return null;
}

const XSMB_TIER_WIDTHS = [5, 5, 5, 5, 4, 4, 3, 2] as const;

function normalizeTier(
  value: unknown,
  tier: XSMBTier,
  expected: number,
  width: number,
): readonly string[] {
  const values = Array.isArray(value) ? value : [value];
  if (values.length !== expected) {
    throw new Error(
      `XSMB tier ${tier} must contain exactly ${expected} result(s).`,
    );
  }
  return values.map((item) => {
    if (
      typeof item === "string" &&
      /^\d+$/.test(item) &&
      item.length <= width
    ) {
      return item.padStart(width, "0");
    }
    if (
      typeof item === "number" &&
      Number.isSafeInteger(item) &&
      item >= 0 &&
      item < 10 ** width
    ) {
      return String(item).padStart(width, "0");
    }
    throw new Error(
      `XSMB tier ${tier} contains an invalid ${width}-digit result.`,
    );
  });
}

export function validateXSMBRecord(
  record: unknown,
  expectedDate: string,
): XSMBResults {
  if (!isRecord(record)) throw new Error("XSMB API record is not an object.");
  const drawDate = normalizeDrawDate(record.date);
  if (drawDate !== expectedDate)
    throw new Error(
      "XSMB API record does not match today's Vietnam draw date.",
    );
  if (!isRecord(record.data))
    throw new Error("XSMB API record has no result data object.");
  const data = record.data;
  const results = {} as Record<XSMBTier, readonly string[]>;
  for (let index = 0; index < XSMB_TIERS.length; index += 1) {
    const tier = XSMB_TIERS[index]!;
    results[tier] = normalizeTier(
      data[tier],
      tier,
      XSMB_TIER_COUNTS[index]!,
      XSMB_TIER_WIDTHS[index]!,
    );
  }
  if (
    data.g8 !== undefined &&
    data.g8 !== null &&
    !(Array.isArray(data.g8) && data.g8.length === 0) &&
    data.g8 !== ""
  ) {
    throw new Error(
      "Unexpected non-empty XSMB g8 tier; refusing to remap results.",
    );
  }
  return results;
}

function unwrapRecords(payload: unknown): unknown[] {
  if (!isRecord(payload) || !("data" in payload))
    throw new Error("XSMB API response has no data field.");
  if (payload.data === null) return [];
  return Array.isArray(payload.data) ? payload.data : [payload.data];
}

async function fetchJson(fetcher: typeof fetch, url: string): Promise<unknown> {
  const response = await fetcher(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok)
    throw new Error(`XSMB API returned HTTP ${response.status}.`);
  return response.json() as Promise<unknown>;
}

export async function collectXSMBLive(
  options: {
    readonly fetcher?: typeof fetch;
    readonly now?: Date;
    readonly outputPath?: string;
  } = {},
): Promise<XSMBLiveSnapshot> {
  const fetcher = options.fetcher ?? fetch;
  const expectedDate = vietnamDate(options.now);
  let selected: { record: unknown; url: string } | null = null;
  let liveError: unknown;
  try {
    const payload = await fetchJson(fetcher, XOSOVN_LIVE_URL);
    const record = unwrapRecords(payload)[0];
    if (record !== undefined) {
      validateXSMBRecord(record, expectedDate);
      selected = { record, url: XOSOVN_LIVE_URL };
    }
  } catch (error) {
    liveError = error;
  }
  if (!selected) {
    try {
      const payload = await fetchJson(fetcher, XOSOVN_HISTORY_URL);
      for (const record of unwrapRecords(payload)) {
        try {
          validateXSMBRecord(record, expectedDate);
          selected = { record, url: XOSOVN_HISTORY_URL };
          break;
        } catch {
          // A non-today or incomplete record is not eligible for the snapshot.
        }
      }
    } catch (error) {
      throw new Error(
        "Both Xổ Số VN endpoints failed or returned no valid complete XSMB draw.",
        { cause: error },
      );
    }
  }
  if (!selected)
    throw new Error(
      "Xổ Số VN returned no complete 27-result XSMB record for today's Vietnam date.",
      { cause: liveError },
    );
  const results = validateXSMBRecord(selected.record, expectedDate);
  const canonical = JSON.stringify({ drawDate: expectedDate, results });
  return {
    schemaVersion: 1,
    source: "LIVE",
    provider: "XoSoVN",
    sourceUrl: selected.url,
    drawDate: expectedDate,
    fetchedAt: (options.now ?? new Date()).toISOString(),
    contentHash: `sha256:${createHash("sha256").update(canonical).digest("hex")}`,
    resultCount: 27,
    results,
  };
}

export function defaultSnapshotPath(): string {
  const localAppData =
    process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local");
  return join(
    localAppData,
    "MysticOS",
    "mystic-number-lab",
    "xsmb-latest.json",
  );
}

export async function writeSnapshotAtomically(
  snapshot: XSMBLiveSnapshot,
  outputPath = defaultSnapshotPath(),
): Promise<void> {
  await mkdir(dirname(outputPath), { recursive: true });
  const temporaryPath = `${outputPath}.${process.pid}.tmp`;
  try {
    await writeFile(temporaryPath, JSON.stringify(snapshot, null, 2) + "\n", {
      encoding: "utf8",
      flag: "wx",
    });
    await rename(temporaryPath, outputPath);
  } catch (error) {
    const { unlink } = await import("node:fs/promises");
    await unlink(temporaryPath).catch(() => undefined);
    throw error;
  }
}

export async function runCollector(
  options: {
    readonly fetcher?: typeof fetch;
    readonly now?: Date;
    readonly outputPath?: string;
  } = {},
): Promise<XSMBLiveSnapshot> {
  const snapshot = await collectXSMBLive(options);
  await writeSnapshotAtomically(snapshot, options.outputPath);
  return snapshot;
}

async function writeCollectorStatus(
  status: "running" | "retrying" | "success" | "failed",
  attempt: number,
  error?: string,
): Promise<void> {
  const directory = dirname(defaultSnapshotPath());
  await mkdir(directory, { recursive: true });
  const target = join(directory, "xsmb-collector-status.json");
  const temporary = `${target}.${process.pid}.tmp`;
  await writeFile(
    temporary,
    JSON.stringify(
      {
        status,
        attempt,
        maxAttempts: 5,
        lastAttemptAt: new Date().toISOString(),
        error: error ?? null,
      },
      null,
      2,
    ) + "\n",
    { encoding: "utf8" },
  );
  await rename(temporary, target);
}

async function main(): Promise<void> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    await writeCollectorStatus("running", attempt).catch(() => undefined);
    try {
      const snapshot = await runCollector();
      await writeCollectorStatus("success", attempt);
      process.stdout.write(
        `XSMB_LIVE_COLLECTOR=PASS ${snapshot.drawDate} ${snapshot.contentHash}\n`,
      );
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 5) {
        process.stderr.write(
          `XSMB_LIVE_COLLECTOR=RETRY ${attempt}/5 ${error instanceof Error ? error.message : String(error)}\n`,
        );
        await writeCollectorStatus(
          "retrying",
          attempt,
          error instanceof Error ? error.message : String(error),
        ).catch(() => undefined);
        await new Promise((resolve) => setTimeout(resolve, 5 * 60_000));
      }
    }
  }
  const message =
    lastError instanceof Error ? lastError.message : String(lastError);
  await writeCollectorStatus("failed", 5, message).catch(() => undefined);
  process.stderr.write(`XSMB_LIVE_COLLECTOR=FAIL ${message}\n`);
  process.exitCode = 1;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await main();
}
