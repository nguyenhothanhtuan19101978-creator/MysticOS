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