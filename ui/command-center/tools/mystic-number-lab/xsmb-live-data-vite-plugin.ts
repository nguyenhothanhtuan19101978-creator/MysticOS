import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import type { Plugin, ViteDevServer } from "vite";

const ENDPOINT = "/__mysticos/mystic-number-lab/xsmb-live-data";
const MAX_SNAPSHOT_AGE_MS = 26 * 60 * 60 * 1000;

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

export function resolveXSMBSnapshotSourceMode(
  ageMs: number,
  latestAttemptFailed: boolean,
): "LIVE" | "LOCAL" {
  return !latestAttemptFailed &&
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
        try {
          const parsed: unknown = JSON.parse(
            await readFile(snapshotPath(), "utf8"),
          );
          const expected: Record<string, number> = {
            db: 1,
            g1: 1,
            g2: 2,
            g3: 6,
            g4: 4,
            g5: 6,
            g6: 3,
            g7: 4,
          };
          const validResults =
            isRecord(parsed) &&
            isRecord(parsed.results) &&
            Object.entries(expected).every(([tier, count]) => {
              const values = parsed.results[tier];
              return (
                Array.isArray(values) &&
                values.length === count &&
                values.every(
                  (value) => typeof value === "string" && /^\d{5}$/.test(value),
                )
              );
            });
          if (
            !isRecord(parsed) ||
            parsed.schemaVersion !== 1 ||
            parsed.provider !== "XoSoVN" ||
            parsed.source !== "LIVE" ||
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
          let latestAttemptFailed = false;
          try {
            const status: unknown = JSON.parse(
              await readFile(
                join(dirname(snapshotPath()), "xsmb-collector-status.json"),
                "utf8",
              ),
            );
            latestAttemptFailed =
              isRecord(status) &&
              status.status === "failed" &&
              typeof status.lastAttemptAt === "string" &&
              Date.parse(status.lastAttemptAt) >= Date.parse(parsed.fetchedAt);
          } catch {
            // No status file means the snapshot age remains the fallback freshness signal.
          }
          const sourceMode = resolveXSMBSnapshotSourceMode(
            age,
            latestAttemptFailed,
          );
          response.statusCode = 200;
          response.end(JSON.stringify({ sourceMode, snapshot: parsed }));
        } catch {
          response.statusCode = 404;
          response.end(JSON.stringify({ sourceMode: "DEMO", snapshot: null }));
        }
      });
    },
  };
}

export const XSMB_LIVE_DATA_ENDPOINT = ENDPOINT;
