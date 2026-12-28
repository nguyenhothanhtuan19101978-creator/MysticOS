import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import type { Plugin, ViteDevServer } from "vite";

const ENDPOINT = "/__mysticos/mystic-number-lab/xsmb-live-data";
const MAX_SNAPSHOT_AGE_MS = 26 * 60 * 60 * 1000;

export interface XSMBCollectorStatus {
  readonly status: "running" | "retrying" | "success" | "failed";
  readonly attempt: number | null;
  readonly maxAttempts: 5 | null;
  readonly lastAttemptAt: string;
  readonly error: string | null;
}

export function normalizeCollectorStatus(value: unknown): XSMBCollectorStatus | null {
  const error = isRecord(value) ? value.error : undefined;
  if (
    !isRecord(value) ||
    !["running", "retrying", "success", "failed"].includes(
      String(value.status),
    ) ||
    typeof value.lastAttemptAt !== "string" ||
    !Number.isFinite(Date.parse(value.lastAttemptAt)) ||
    (error !== null && typeof error !== "string")
  ) {
    return null;
  }
  if (value.attempt === undefined && value.maxAttempts === undefined) {
    if (value.status !== "success" && value.status !== "failed") return null;
    return {
      status: value.status as XSMBCollectorStatus["status"],
      attempt: null,
      maxAttempts: null,
      lastAttemptAt: value.lastAttemptAt,
      error: error as string | null,
    };
  }
  if (
    !Number.isInteger(value.attempt) ||
    (value.attempt as number) < 1 ||
    (value.attempt as number) > 5 ||
    value.maxAttempts !== 5
  ) {
    return null;
  }
  return value as unknown as XSMBCollectorStatus;
}

function vietnamDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function snapshotPath(): string {
  const localAppData =
    process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local");
  return join(
    localAppData,
    "MysticOS",
    "mystic-number-lab",
    "xsmb-latest.json",
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

const XSMB_TIER_SHAPES: Readonly<Record<string, { count: number; width: number }>> = {
  db: { count: 1, width: 5 },
  g1: { count: 1, width: 5 },
  g2: { count: 2, width: 5 },
  g3: { count: 6, width: 5 },
  g4: { count: 4, width: 4 },
  g5: { count: 6, width: 4 },
  g6: { count: 3, width: 3 },
  g7: { count: 4, width: 2 },
};

export function isValidXSMBResults(value: unknown): boolean {
  return (
    isRecord(value) &&
    Object.entries(XSMB_TIER_SHAPES).every(([tier, shape]) => {
      const values = value[tier];
      return (
        Array.isArray(values) &&
        values.length === shape.count &&
        values.every(
          (item) =>
            typeof item === "string" &&
            item.length === shape.width &&
            /^\d+$/.test(item),
        )
      );
    })
  );
}

export function resolveXSMBSnapshotSourceMode(
  ageMs: number,
  latestAttemptFailed: boolean,
  isCurrentDrawDate: boolean,
): "LIVE" | "LOCAL" {
  return isCurrentDrawDate &&
    !latestAttemptFailed &&
    Number.isFinite(ageMs) &&
    ageMs >= 0 &&
    ageMs <= MAX_SNAPSHOT_AGE_MS
    ? "LIVE"
    : "LOCAL";
}

export function mysticNumberLabLiveDataVitePlugin(): Plugin {
  return {
    name: "mystic-number-lab-live-data",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(ENDPOINT, async (request, response) => {
        response.setHeader("Cache-Control", "no-store");
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        if (request.method !== "GET") {
          response.statusCode = 405;
          response.setHeader("Allow", "GET");
          response.end(JSON.stringify({ error: "Method Not Allowed" }));
          return;
        }
        let collectorStatus: XSMBCollectorStatus | null = null;
        try {
          const statusValue: unknown = JSON.parse(
            await readFile(
              join(dirname(snapshotPath()), "xsmb-collector-status.json"),
              "utf8",
            ),
          );
          collectorStatus = normalizeCollectorStatus(statusValue);
        } catch {
          // A missing status file is reported as unknown, never inferred.
        }
        try {
          const parsed: unknown = JSON.parse(
            await readFile(snapshotPath(), "utf8"),
          );
          let validSourceUrl = false;
          if (isRecord(parsed) && typeof parsed.sourceUrl === "string") {
            try {
              const sourceUrl = new URL(parsed.sourceUrl);
              validSourceUrl =
                sourceUrl.protocol === "https:" &&
                sourceUrl.hostname === "api.xosovnm.net";
            } catch {
              validSourceUrl = false;
            }
          }
          const validResults =
            isRecord(parsed) && isValidXSMBResults(parsed.results);
          if (
            !isRecord(parsed) ||
            parsed.schemaVersion !== 1 ||
            parsed.provider !== "XoSoVN" ||
            parsed.source !== "LIVE" ||
            !validSourceUrl ||
            typeof parsed.drawDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(parsed.drawDate) ||
            !validResults ||
            parsed.resultCount !== 27 ||
            typeof parsed.fetchedAt !== "string" ||
            !Number.isFinite(Date.parse(parsed.fetchedAt)) ||
            typeof parsed.contentHash !== "string" ||
            !/^sha256:[a-f0-9]{64}$/.test(parsed.contentHash)
          ) {
            throw new Error(
              "Snapshot schema, result counts, or provenance is invalid.",
            );
          }
          const age = Date.now() - Date.parse(parsed.fetchedAt);
          const latestAttemptFailed =
            collectorStatus !== null &&
            collectorStatus.status !== "success" &&
            Date.parse(collectorStatus.lastAttemptAt) >=
              Date.parse(parsed.fetchedAt);
          const sourceMode = resolveXSMBSnapshotSourceMode(
            age,
            latestAttemptFailed,
            parsed.drawDate === vietnamDate(),
          );
          response.statusCode = 200;
          response.end(
            JSON.stringify({ sourceMode, snapshot: parsed, collectorStatus }),
          );
        } catch {
          response.statusCode = 404;
          response.end(
            JSON.stringify({
              sourceMode: "DEMO",
              snapshot: null,
              collectorStatus,
            }),
          );
        }
      });
    },
  };
}

export const XSMB_LIVE_DATA_ENDPOINT = ENDPOINT;
