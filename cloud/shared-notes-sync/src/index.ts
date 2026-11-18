export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface Env {
  DB: D1Database;
  PILOT_MODE?: string;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "content-type, x-device-id, x-challenge-id, x-request-timestamp, x-request-signature",
          "access-control-max-age": "600",
        },
      });
    }

    if (url.pathname === "/v1/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1 AS ok").first();
        return json({
          schemaVersion: 1,
          service: "mysticos-shared-notes-sync",
          status: "ok",
          mode: env.PILOT_MODE === "synthetic" ? "synthetic-pilot" : "disabled",
          syncEnabled: false,
        });
      } catch {
        return json({
          schemaVersion: 1,
          service: "mysticos-shared-notes-sync",
          status: "degraded",
          syncEnabled: false,
        }, 503);
      }
    }

    if (url.pathname.startsWith("/v1/")) {
      return json({
        schemaVersion: 1,
        error: {
          code: "HUB_ENDPOINT_NOT_ENABLED",
          message: "Sync endpoints are disabled until device authentication and E2EE gates are verified.",
          retryable: false,
        },
      }, 503);
    }

    return json({ schemaVersion: 1, error: { code: "RESOURCE_NOT_FOUND", message: "Not found", retryable: false } }, 404);
  },
};
