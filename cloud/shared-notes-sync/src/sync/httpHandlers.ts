import {
  authenticateProtectedRequest,
} from "../security/protectedRequest";
import type { ChallengeD1Database } from "../security/challengeStore";
import {
  IdempotencyKeyReuseError,
  InvalidPushBatchError,
  persistPushBatch,
  PushPilotModeDisabledError,
  PushWorkspaceUnavailableError,
  type PushD1Database,
} from "./pushPersistence";
import {
  PullCursorInvalidError,
  PullPilotModeDisabledError,
  PullWorkspaceUnavailableError,
  readPullPage,
  type PullD1Database,
} from "./pullPersistence";
import { validatePushBatch } from "./operationContract";
import { parseStrictJson } from "../security/strictJson";

export interface SyncHttpDatabase extends ChallengeD1Database {
  prepare(query: string): ReturnType<ChallengeD1Database["prepare"]>;
}

export interface SyncHttpEnv {
  DB: SyncHttpDatabase;
  PILOT_MODE?: string;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function errorResponse(
  code: string,
  message: string,
  status: number,
  retryable = false,
  details?: unknown,
): Response {
  return json({
    schemaVersion: 1,
    error: { code, message, retryable, ...(details === undefined ? {} : { details }) },
  }, status);
}

async function workspaceForApprovedDevice(
  db: SyncHttpDatabase,
  deviceId: string,
): Promise<string | null> {
  const row = await db.prepare(
    `SELECT w.id AS workspace_id
     FROM workspaces w
     JOIN devices d ON d.workspace_id = w.id
     WHERE d.id = ? AND d.status = 'approved'
       AND w.status = 'active'
       AND w.data_mode = 'synthetic-plaintext-v1'`,
  ).bind(deviceId).first<{ workspace_id: string }>();
  return row?.workspace_id ?? null;
}

async function handlePush(
  request: Request,
  env: SyncHttpEnv,
): Promise<Response> {
  const auth = await authenticateProtectedRequest(request, env.DB);
  if (!auth.ok) {
    return errorResponse(auth.code, auth.message, auth.status, auth.retryable);
  }

  let body: unknown;
  try {
    body = parseStrictJson(new TextDecoder("utf-8", { fatal: true }).decode(auth.request.rawBody));
  } catch {
    return errorResponse("VALIDATION_FAILED", "Push body must be valid UTF-8 JSON.", 400);
  }

  let workspaceId: string | null;
  try {
    workspaceId = await workspaceForApprovedDevice(env.DB, auth.request.deviceId);
  } catch {
    return errorResponse("HUB_UNAVAILABLE", "Workspace lookup is temporarily unavailable.", 503, true);
  }
  if (!workspaceId) {
    return errorResponse("DEVICE_NOT_APPROVED", "Device is not approved for an active workspace.", 403);
  }

  const validation = validatePushBatch(body, {
    workspaceId,
    deviceId: auth.request.deviceId,
  });
  if (!validation.ok) {
    return errorResponse("VALIDATION_FAILED", "Push body does not match schema version 1.", 400, false, validation.errors);
  }

  try {
    const results = await persistPushBatch(env.DB as unknown as PushD1Database, validation.batch, {
      workspaceId,
      deviceId: auth.request.deviceId,
      now: new Date().toISOString(),
      pilotMode: env.PILOT_MODE ?? "",
    });
    return json({ schemaVersion: 1, results });
  } catch (error) {
    if (error instanceof IdempotencyKeyReuseError) {
      return errorResponse("IDEMPOTENCY_KEY_REUSE", "Operation ID was already used with a different request.", 409);
    }
    if (error instanceof InvalidPushBatchError) {
      return errorResponse("VALIDATION_FAILED", "Push body failed server-side validation.", 400);
    }
    if (error instanceof PushWorkspaceUnavailableError) {
      return errorResponse("DEVICE_NOT_APPROVED", "Device or workspace is no longer active.", 403);
    }
    if (error instanceof PushPilotModeDisabledError) {
      return errorResponse("HUB_ENDPOINT_NOT_ENABLED", "Synthetic Push persistence is disabled.", 503);
    }
    return errorResponse("HUB_UNAVAILABLE", "Push persistence is temporarily unavailable.", 503, true);
  }
}

function parsePullQuery(url: URL):
  | { ok: true; cursor: string | undefined; limit: number | undefined }
  | { ok: false } {
  const allowed = new Set(["cursor", "limit"]);
  for (const key of url.searchParams.keys()) {
    if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) return { ok: false };
  }

  const cursorValues = url.searchParams.getAll("cursor");
  const limitValues = url.searchParams.getAll("limit");
  const cursor = cursorValues.length === 0 ? undefined : cursorValues[0];
  const limitText = limitValues[0];

  // Cursor shape and scope are classified by Pull persistence as CURSOR_INVALID.
  if (limitText !== undefined && (!/^\d+$/.test(limitText) || !Number.isSafeInteger(Number(limitText)) || Number(limitText) < 1)) {
    return { ok: false };
  }
  return {
    ok: true,
    cursor,
    limit: limitText === undefined ? undefined : Number(limitText),
  };
}

async function handlePull(
  request: Request,
  env: SyncHttpEnv,
): Promise<Response> {
  const auth = await authenticateProtectedRequest(request, env.DB);
  if (!auth.ok) {
    return errorResponse(auth.code, auth.message, auth.status, auth.retryable);
  }

  const parsedQuery = parsePullQuery(new URL(request.url));
  if (!parsedQuery.ok) {
    return errorResponse("VALIDATION_FAILED", "Pull query must contain only one cursor and one positive integer limit.", 400);
  }

  let workspaceId: string | null;
  try {
    workspaceId = await workspaceForApprovedDevice(env.DB, auth.request.deviceId);
  } catch {
    return errorResponse("HUB_UNAVAILABLE", "Workspace lookup is temporarily unavailable.", 503, true);
  }
  if (!workspaceId) {
    return errorResponse("DEVICE_NOT_APPROVED", "Device is not approved for an active workspace.", 403);
  }

  try {
    const page = await readPullPage(env.DB as unknown as PullD1Database, parsedQuery.cursor, parsedQuery.limit, {
      workspaceId,
      deviceId: auth.request.deviceId,
      now: new Date().toISOString(),
      pilotMode: env.PILOT_MODE ?? "",
    });
    return json(page);
  } catch (error) {
    if (error instanceof PullCursorInvalidError) {
      // Pilot cursors do not expire. Invalid, unknown and wrong-scope cursors
      // must not instruct clients to discard local state or start a resync.
      return errorResponse("CURSOR_INVALID", "Pull cursor is invalid or unavailable.", 400);
    }
    if (error instanceof PullWorkspaceUnavailableError) {
      return errorResponse("DEVICE_NOT_APPROVED", "Device or workspace is no longer active.", 403);
    }
    if (error instanceof PullPilotModeDisabledError) {
      return errorResponse("HUB_ENDPOINT_NOT_ENABLED", "Synthetic Pull persistence is disabled.", 503);
    }
    return errorResponse("HUB_UNAVAILABLE", "Pull persistence is temporarily unavailable.", 503, true);
  }
}

export async function handleProtectedSyncRequest(
  request: Request,
  env: SyncHttpEnv,
): Promise<Response> {
  if (request.method === "POST" && new URL(request.url).pathname === "/v1/sync/push") {
    return handlePush(request, env);
  }
  if (request.method === "GET" && new URL(request.url).pathname === "/v1/sync/pull") {
    return handlePull(request, env);
  }
  return errorResponse("RESOURCE_NOT_FOUND", "Not found.", 404);
}
