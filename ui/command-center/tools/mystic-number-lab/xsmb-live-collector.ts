import { createHash, randomUUID } from "node:crypto";
import {
  link,
  mkdir,
  readdir,
  readFile,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

export const XOSOVN_LIVE_URL =
  "https://api.xosovnm.net/api/live/today?region=mien-bac";
export const XOSOVN_HISTORY_URL =
  "https://api.xosovnm.net/api/lottery/region/mien-bac?limit=10";
export const XOSOVN_DATE_URL =
  "https://api.xosovnm.net/api/lottery/region/mien-bac";
export const XSMB_BACKFILL_DAYS = 10;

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

export interface XSMBBackfill {
  readonly dates: readonly string[];
  readonly snapshots: readonly XSMBLiveSnapshot[];
  readonly latest: XSMBLiveSnapshot;
}

interface CollectorOptions {
  readonly fetcher?: typeof fetch;
  readonly now?: Date;
  readonly outputPath?: string;
  readonly archiveDirectory?: string;
}

export interface XSMBArchiveHistoryBackfillReport {
  readonly schemaVersion: 1;
  readonly mode: "ARCHIVE_ONLY";
  readonly provenance: "SINGLE_SOURCE_ARCHIVE";
  readonly startedAt: string;
  readonly completedAt: string;
  readonly requestedDates: readonly string[];
  readonly created: readonly {
    readonly drawDate: string;
    readonly archivePath: string;
    readonly archiveFileHash: string;
    readonly contentHash: string;
  }[];
  readonly unchanged: readonly {
    readonly drawDate: string;
    readonly archivePath: string;
    readonly archiveFileHash: string;
    readonly contentHash: string;
  }[];
  readonly conflicts: readonly {
    readonly drawDate: string;
    readonly archivePath: string;
    readonly existingArchiveFileHash: string;
    readonly existingContentHash: string | null;
    readonly fetchedContentHash: string;
    readonly reason: string;
  }[];
  readonly unavailable: readonly {
    readonly drawDate: string;
    readonly reason: string;
  }[];
  readonly errors: readonly {
    readonly drawDate: string;
    readonly reason: string;
  }[];
}

interface XSMBArchiveHistoryBackfillOptions extends CollectorOptions {
  readonly days?: number;
  readonly reportDirectory?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function vietnamDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function normalizeDrawDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
  if (match) {
    const iso = `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
    return isValidIsoDate(iso) ? iso : null;
  }
  return isValidIsoDate(trimmed) ? trimmed : null;
}

function backfillDates(today: string): string[] {
  if (!isValidIsoDate(today)) {
    throw new Error(`Invalid Vietnam draw date: ${today}.`);
  }
  const cursor = new Date(`${today}T00:00:00.000Z`);
  const dates: string[] = [];
  for (let offset = XSMB_BACKFILL_DAYS - 1; offset >= 0; offset -= 1) {
    const date = new Date(cursor);
    date.setUTCDate(date.getUTCDate() - offset);
    dates.push(date.toISOString().slice(0, 10));
  }
  return dates;
}

function providerDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function dateRequestUrl(isoDate: string): string {
  const date = encodeURIComponent(providerDate(isoDate));
  return `${XOSOVN_DATE_URL}?date=${date}&limit=1`;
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
  if (drawDate !== expectedDate) {
    throw new Error(`XSMB API record does not match ${expectedDate}.`);
  }
  if (!isRecord(record.data)) {
    throw new Error("XSMB API record has no result data object.");
  }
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
  if (!isRecord(payload) || !("data" in payload)) {
    throw new Error("XSMB API response has no data field.");
  }
  if (payload.data === null) return [];
  return Array.isArray(payload.data) ? payload.data : [payload.data];
}

async function fetchJson(fetcher: typeof fetch, url: string): Promise<unknown> {
  const response = await fetcher(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`XSMB API returned HTTP ${response.status}.`);
  }
  return response.json() as Promise<unknown>;
}

function createSnapshot(
  record: unknown,
  expectedDate: string,
  sourceUrl: string,
  now?: Date,
): XSMBLiveSnapshot {
  const results = validateXSMBRecord(record, expectedDate);
  const canonical = JSON.stringify({ drawDate: expectedDate, results });
  return {
    schemaVersion: 1,
    source: "LIVE",
    provider: "XoSoVN",
    sourceUrl,
    drawDate: expectedDate,
    fetchedAt: (now ?? new Date()).toISOString(),
    contentHash: `sha256:${createHash("sha256").update(canonical).digest("hex")}`,
    resultCount: 27,
    results,
  };
}

async function collectDate(
  drawDate: string,
  options: CollectorOptions,
): Promise<XSMBLiveSnapshot> {
  const fetcher = options.fetcher ?? fetch;
  const url = dateRequestUrl(drawDate);
  const payload = await fetchJson(fetcher, url);
  const records = unwrapRecords(payload);
  const matching = records.filter(
    (record) => isRecord(record) && normalizeDrawDate(record.date) === drawDate,
  );
  if (matching.length !== 1) {
    throw new Error(
      `XoSoVN returned ${matching.length} matching record(s) for ${drawDate}; exactly one is required.`,
    );
  }
  return createSnapshot(matching[0], drawDate, url, options.now);
}

export async function collectXSMBLive(
  options: CollectorOptions = {},
): Promise<XSMBLiveSnapshot> {
  const fetcher = options.fetcher ?? fetch;
  const expectedDate = vietnamDate(options.now);

  try {
    const payload = await fetchJson(fetcher, XOSOVN_LIVE_URL);
    const matches = unwrapRecords(payload).filter(
      (record) =>
        isRecord(record) && normalizeDrawDate(record.date) === expectedDate,
    );
    if (matches.length === 1) {
      return createSnapshot(
        matches[0],
        expectedDate,
        XOSOVN_LIVE_URL,
        options.now,
      );
    }
    if (matches.length > 1) {
      throw new Error(
        `XoSoVN LIVE returned duplicate records for ${expectedDate}.`,
      );
    }
  } catch {
    // Continue to the provider history and date-query fallbacks.
  }

  try {
    const payload = await fetchJson(fetcher, XOSOVN_HISTORY_URL);
    const matches = unwrapRecords(payload).filter(
      (record) =>
        isRecord(record) && normalizeDrawDate(record.date) === expectedDate,
    );
    if (matches.length === 1) {
      return createSnapshot(
        matches[0],
        expectedDate,
        XOSOVN_HISTORY_URL,
        options.now,
      );
    }
    if (matches.length > 1) {
      throw new Error(
        `XoSoVN history returned duplicate records for ${expectedDate}.`,
      );
    }
  } catch {
    // The history endpoint may return data:null; try the date-specific endpoint.
  }

  return collectDate(expectedDate, options);
}

export async function collectXSMBBackfill(
  options: CollectorOptions = {},
): Promise<XSMBBackfill> {
  const dates = backfillDates(vietnamDate(options.now));
  const historicalDates = dates.slice(0, -1);
  const snapshots: XSMBLiveSnapshot[] = [];

  for (const drawDate of historicalDates) {
    snapshots.push(await collectDate(drawDate, options));
  }

  const latest = await collectXSMBLive(options);
  if (latest.drawDate !== dates[dates.length - 1]) {
    throw new Error(
      `XSMB LIVE returned ${latest.drawDate}; expected ${dates[dates.length - 1]}.`,
    );
  }
  snapshots.push(latest);

  if (snapshots.length !== XSMB_BACKFILL_DAYS) {
    throw new Error(
      `XSMB backfill incomplete: ${snapshots.length}/${XSMB_BACKFILL_DAYS} days.`,
    );
  }

  const distinctDates = new Set(snapshots.map((snapshot) => snapshot.drawDate));
  if (
    distinctDates.size !== XSMB_BACKFILL_DAYS ||
    dates.some((date) => !distinctDates.has(date))
  ) {
    throw new Error(
      "XSMB backfill does not contain 10 distinct consecutive dates.",
    );
  }

  return { dates, snapshots, latest };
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

function defaultArchiveDirectory(): string {
  return join(dirname(defaultSnapshotPath()), "archive");
}

function archiveContentHash(snapshot: {
  readonly drawDate: string;
  readonly results: unknown;
}): string {
  const canonical = JSON.stringify({
    drawDate: snapshot.drawDate,
    results: snapshot.results,
  });
  return `sha256:${createHash("sha256").update(canonical).digest("hex")}`;
}

function errorCode(error: unknown): string | null {
  if (!isRecord(error) || typeof error.code !== "string") return null;
  return error.code;
}

async function createFileWithoutOverwrite(
  targetPath: string,
  content: string,
): Promise<boolean> {
  const temporaryPath = `${targetPath}.${process.pid}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, content, {
    encoding: "utf8",
    flag: "wx",
  });
  try {
    await link(temporaryPath, targetPath);
    return true;
  } catch (error) {
    if (errorCode(error) === "EEXIST") return false;
    throw error;
  } finally {
    await unlink(temporaryPath).catch(() => undefined);
  }
}

async function readAndVerifyArchiveHash(
  archivePath: string,
  expectedDate: string,
): Promise<string> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(archivePath, "utf8")) as unknown;
  } catch (error) {
    throw new Error(`Existing XSMB archive is unreadable: ${archivePath}.`, {
      cause: error,
    });
  }
  if (
    !isRecord(parsed) ||
    parsed.drawDate !== expectedDate ||
    typeof parsed.contentHash !== "string" ||
    !isRecord(parsed.results)
  ) {
    throw new Error(
      `Existing XSMB archive has an invalid schema: ${archivePath}.`,
    );
  }
  const calculated = archiveContentHash({
    drawDate: expectedDate,
    results: parsed.results,
  });
  if (parsed.contentHash !== calculated) {
    throw new Error(`Existing XSMB archive hash mismatch: ${archivePath}.`);
  }
  return calculated;
}

async function writeArchiveCreateOnly(
  snapshot: XSMBLiveSnapshot,
  archiveDirectory: string,
): Promise<void> {
  await mkdir(archiveDirectory, { recursive: true });
  const dateName = `xsmb-${snapshot.drawDate}`;
  const primaryPath = join(archiveDirectory, `${dateName}.json`);
  const serialized = `${JSON.stringify(snapshot, null, 2)}\n`;

  if (await createFileWithoutOverwrite(primaryPath, serialized)) return;

  const existingHash = await readAndVerifyArchiveHash(
    primaryPath,
    snapshot.drawDate,
  );
  if (existingHash === snapshot.contentHash) return;

  const versionPath = join(
    archiveDirectory,
    `${dateName}-${snapshot.contentHash.replace(/^sha256:/, "")}.json`,
  );
  if (await createFileWithoutOverwrite(versionPath, serialized)) return;

  const versionHash = await readAndVerifyArchiveHash(
    versionPath,
    snapshot.drawDate,
  );
  if (versionHash !== snapshot.contentHash) {
    throw new Error(
      `XSMB immutable archive version collision for ${snapshot.drawDate}.`,
    );
  }
}

function archiveHistoryDates(today: string, days: number): string[] {
  if (!Number.isSafeInteger(days) || days < 1 || days > 90) {
    throw new Error(
      "XSMB archive history days must be an integer from 1 to 90.",
    );
  }
  if (!isValidIsoDate(today)) {
    throw new Error(`Invalid Vietnam draw date: ${today}.`);
  }
  const cursor = new Date(`${today}T00:00:00.000Z`);
  const dates: string[] = [];
  for (let offset = days; offset >= 1; offset -= 1) {
    const date = new Date(cursor);
    date.setUTCDate(date.getUTCDate() - offset);
    dates.push(date.toISOString().slice(0, 10));
  }
  return dates;
}

function sha256FileBytes(value: string | Buffer): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

interface ExistingArchiveFile {
  readonly archivePath: string;
  readonly archiveFileHash: string;
  readonly contentHash: string | null;
  readonly valid: boolean;
}

async function inspectExistingDateArchives(
  archiveDirectory: string,
  drawDate: string,
): Promise<ExistingArchiveFile[]> {
  let names: string[];
  try {
    names = await readdir(archiveDirectory);
  } catch (error) {
    if (errorCode(error) === "ENOENT") return [];
    throw error;
  }
  const pattern = new RegExp(
    `^xsmb-${drawDate}(?:-[a-f0-9]{64})?\\.json$`,
    "i",
  );
  const existing: ExistingArchiveFile[] = [];
  for (const name of names.filter((item) => pattern.test(item)).sort()) {
    const archivePath = join(archiveDirectory, name);
    const bytes = await readFile(archivePath);
    const archiveFileHash = sha256FileBytes(bytes);
    let contentHash: string | null = null;
    let valid = false;
    try {
      const parsed = JSON.parse(bytes.toString("utf8")) as unknown;
      if (
        isRecord(parsed) &&
        parsed.drawDate === drawDate &&
        typeof parsed.contentHash === "string" &&
        isRecord(parsed.results)
      ) {
        contentHash = archiveContentHash({
          drawDate,
          results: parsed.results,
        });
        valid = parsed.contentHash === contentHash;
      }
    } catch {
      // An existing archive that cannot be parsed is preserved and quarantined.
    }
    existing.push({ archivePath: name, archiveFileHash, contentHash, valid });
  }
  return existing;
}

/**
 * Backfills completed historical dates without touching the live projection,
 * collector status, or any existing archive. Conflicts are reported separately.
 */
export async function backfillXSMBArchivesOnly(
  options: XSMBArchiveHistoryBackfillOptions = {},
): Promise<{
  readonly report: XSMBArchiveHistoryBackfillReport;
  readonly reportPath: string;
}> {
  const runTime = options.now ?? new Date();
  const startedAt = runTime.toISOString();
  const days = options.days ?? 30;
  const dates = archiveHistoryDates(vietnamDate(runTime), days);
  const archiveDirectory =
    options.archiveDirectory ?? defaultArchiveDirectory();
  const reportDirectory =
    options.reportDirectory ?? dirname(defaultSnapshotPath());
  const created: XSMBArchiveHistoryBackfillReport["created"][number][] = [];
  const unchanged: XSMBArchiveHistoryBackfillReport["unchanged"][number][] = [];
  const conflicts: XSMBArchiveHistoryBackfillReport["conflicts"][number][] = [];
  const unavailable: XSMBArchiveHistoryBackfillReport["unavailable"][number][] =
    [];
  const errors: XSMBArchiveHistoryBackfillReport["errors"][number][] = [];

  for (const drawDate of dates) {
    let snapshot: XSMBLiveSnapshot;
    try {
      snapshot = await collectDate(drawDate, options);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (reason.includes("returned 0 matching record(s)")) {
        unavailable.push({ drawDate, reason });
      } else {
        errors.push({ drawDate, reason });
      }
      continue;
    }

    let existing: ExistingArchiveFile[];
    try {
      existing = await inspectExistingDateArchives(archiveDirectory, drawDate);
    } catch (error) {
      errors.push({
        drawDate,
        reason: error instanceof Error ? error.message : String(error),
      });
      continue;
    }
    if (existing.length > 0) {
      const matching = existing.filter(
        (item) => item.valid && item.contentHash === snapshot.contentHash,
      );
      const mismatching = existing.filter(
        (item) => !item.valid || item.contentHash !== snapshot.contentHash,
      );
      if (mismatching.length === 0 && matching.length > 0) {
        for (const item of matching) {
          unchanged.push({
            drawDate,
            archivePath: item.archivePath,
            archiveFileHash: item.archiveFileHash,
            contentHash: item.contentHash!,
          });
        }
      } else {
        for (const item of mismatching) {
          conflicts.push({
            drawDate,
            archivePath: item.archivePath,
            existingArchiveFileHash: item.archiveFileHash,
            existingContentHash: item.valid ? item.contentHash : null,
            fetchedContentHash: snapshot.contentHash,
            reason: item.valid
              ? "EXISTING_CONTENT_DIFFERS"
              : "EXISTING_ARCHIVE_UNVERIFIABLE",
          });
        }
      }
      continue;
    }

    await mkdir(archiveDirectory, { recursive: true });
    const archivePath = join(archiveDirectory, `xsmb-${drawDate}.json`);
    const serialized = `${JSON.stringify(snapshot, null, 2)}\n`;
    if (await createFileWithoutOverwrite(archivePath, serialized)) {
      created.push({
        drawDate,
        archivePath: `xsmb-${drawDate}.json`,
        archiveFileHash: sha256FileBytes(serialized),
        contentHash: snapshot.contentHash,
      });
      continue;
    }

    let raced: ExistingArchiveFile[];
    try {
      raced = await inspectExistingDateArchives(archiveDirectory, drawDate);
    } catch (error) {
      errors.push({
        drawDate,
        reason: error instanceof Error ? error.message : String(error),
      });
      continue;
    }
    for (const item of raced) {
      const matches = item.valid && item.contentHash === snapshot.contentHash;
      if (matches) {
        unchanged.push({
          drawDate,
          archivePath: item.archivePath,
          archiveFileHash: item.archiveFileHash,
          contentHash: item.contentHash!,
        });
      } else {
        conflicts.push({
          drawDate,
          archivePath: item.archivePath,
          existingArchiveFileHash: item.archiveFileHash,
          existingContentHash: item.valid ? item.contentHash : null,
          fetchedContentHash: snapshot.contentHash,
          reason: item.valid
            ? "CONCURRENT_CONTENT_CONFLICT"
            : "EXISTING_ARCHIVE_UNVERIFIABLE",
        });
      }
    }
  }

  const report: XSMBArchiveHistoryBackfillReport = {
    schemaVersion: 1,
    mode: "ARCHIVE_ONLY",
    provenance: "SINGLE_SOURCE_ARCHIVE",
    startedAt,
    completedAt: new Date().toISOString(),
    requestedDates: dates,
    created,
    unchanged,
    conflicts,
    unavailable,
    errors,
  };
  await mkdir(reportDirectory, { recursive: true });
  const reportPath = join(
    reportDirectory,
    `xsmb-archive-backfill-${Date.now()}-${randomUUID()}.json`,
  );
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, {
    encoding: "utf8",
    flag: "wx",
  });
  return { report, reportPath };
}

export async function writeSnapshotAtomically(
  snapshot: XSMBLiveSnapshot,
  outputPath = defaultSnapshotPath(),
): Promise<void> {
  await mkdir(dirname(outputPath), { recursive: true });
  const temporaryPath = `${outputPath}.${process.pid}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryPath, `${JSON.stringify(snapshot, null, 2)}\n`, {
      encoding: "utf8",
      flag: "wx",
    });
    await rename(temporaryPath, outputPath);
  } catch (error) {
    await unlink(temporaryPath).catch(() => undefined);
    throw error;
  }
}

export async function runCollector(
  options: CollectorOptions = {},
): Promise<XSMBLiveSnapshot> {
  const backfill = await collectXSMBBackfill(options);
  const archiveDirectory =
    options.archiveDirectory ?? defaultArchiveDirectory();

  for (const snapshot of backfill.snapshots) {
    await writeArchiveCreateOnly(snapshot, archiveDirectory);
  }

  await writeSnapshotAtomically(backfill.latest, options.outputPath);
  return backfill.latest;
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
        `XSMB_LIVE_COLLECTOR=PASS BACKFILL=${XSMB_BACKFILL_DAYS} ${snapshot.drawDate} ${snapshot.contentHash}\n`,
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
