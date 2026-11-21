import { randomBytes } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import { request } from "node:http";
import type { AddressInfo } from "node:net";
import {
  createFounderAuthenticationHttpServer,
  FOUNDER_AUTH_COOKIE,
  FOUNDER_AUTH_LOGIN_PATH,
  FOUNDER_AUTH_LOGOUT_PATH,
  FOUNDER_AUTH_SESSION_PATH,
  FOUNDER_AUTH_ZALO_STEP_UP_PATH,
  FOUNDER_AUTH_ZALO_LOGIN_PATH,
} from "./FounderAuthenticationHttpHandler.js";
import { signFounderStepUpServiceRequest } from "../auth-contracts/FounderStepUpServiceRequest.js";

const ORIGIN = "https://command.example.test";
const TOKEN = "a".repeat(64);
const STEP_UP_KEY = randomBytes(32);

function createHarness(overrides: {
  trustedProxyAddresses?: ReadonlySet<string>;
  allowedOrigins?: ReadonlySet<string>;
  stepUp?: boolean;
  resolveFails?: boolean;
  revokeFails?: boolean;
} = {}) {
  const calls: Array<{ kind: string; values: unknown[] }> = [];
  let token: string | null = TOKEN;
  const sessions = {
    async login(secret: string, source: string) {
      calls.push({ kind: "login", values: [secret, source] });
      if (secret !== "correct horse battery") return null;
      // A successful login always creates a new opaque token; it never adopts
      // a caller-supplied pre-authentication cookie.
      token = "b".repeat(64);
      return token;
    },
    async loginWithLinkedIdentity(founderId: string) {
      calls.push({ kind: "zaloLogin", values: [founderId] });
      if (founderId !== "founder-1") return null;
      token = "c".repeat(64);
      return token;
    },
    async resolve(value: string) {
      calls.push({ kind: "resolve", values: [value] });
      if (overrides.resolveFails) throw new Error("Founder session resolver unavailable");
      return value === token ? {
        founderId: "founder-1",
        sessionId: "session-internal",
        authenticatedAt: 100,
        lastActiveAt: 200,
      } : null;
    },
    revoke(value: string) {
      calls.push({ kind: "revoke", values: [value] });
      if (value !== token || overrides.revokeFails) return false;
      token = null;
      return true;
    },
  };
  const stepUpCalls: unknown[][] = [];
  const consumedTestNonces = new Set<string>();
  const server = createFounderAuthenticationHttpServer({
    sessions,
    ...(overrides.stepUp ? {
      stepUpServiceKey: STEP_UP_KEY,
      stepUpNonces: {
        consumeOnce: (nonce: string) => {
          if (consumedTestNonces.has(nonce)) return false;
          consumedTestNonces.add(nonce);
          return true;
        },
      },
      stepUpIssuer: { issueForZaloAccountLink: async (...values: [string, string, string]) => {
        stepUpCalls.push(values);
        return "signed-founder-proof";
      } },
    } : {}),
    allowedOrigins: overrides.allowedOrigins ?? new Set([ORIGIN]),
    trustedProxyAddresses: overrides.trustedProxyAddresses ?? new Set(["127.0.0.1"]),
  });
  return { server, calls, stepUpCalls };
}

async function listen(server: ReturnType<typeof createFounderAuthenticationHttpServer>) {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as AddressInfo;
  return `http://127.0.0.1:${address.port}`;
}

async function sendChunked(base: string, path: string, chunks: string[], headers: Record<string, string>) {
  return new Promise<{ status: number; headers: import("node:http").IncomingHttpHeaders; body: string }>((resolve, reject) => {
    const req = request(new URL(path, base), { method: "POST", headers }, (res) => {
      const received: Buffer[] = [];
      res.on("data", (chunk: Buffer) => received.push(chunk));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(received).toString("utf8") }));
    });
    req.on("error", reject);
    for (const chunk of chunks) req.write(chunk);
    req.end();
  });
}

async function sendRawTarget(base: string, target: string, headers: Record<string, string>) {
  const parsed = new URL(base);
  return new Promise<{ status: number; headers: import("node:http").IncomingHttpHeaders; body: string }>((resolve, reject) => {
    const req = request({ hostname: parsed.hostname, port: Number(parsed.port), path: target, method: "POST", headers }, (res) => {
      const received: Buffer[] = [];
      res.on("data", (chunk: Buffer) => received.push(chunk));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(received).toString("utf8") }));
    });
    req.on("error", reject);
    req.end();
  });
}
async function send(base: string, path: string, options: {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
} = {}) {
  return new Promise<{ status: number; headers: import("node:http").IncomingHttpHeaders; body: string }>((resolve, reject) => {
    const req = request(new URL(path, base), {
      method: options.method ?? "POST",
      headers: options.headers,
    }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () => resolve({
        status: res.statusCode ?? 0,
        headers: res.headers,
        body: Buffer.concat(chunks).toString("utf8"),
      }));
    });
    req.on("error", reject);
    req.end(options.body);
  });
}

const active: Array<ReturnType<typeof createFounderAuthenticationHttpServer>> = [];
afterEach(async () => {
  await Promise.all(active.splice(0).map((server) =>
    new Promise<void>((resolve) => server.close(() => resolve())),
  ));
});

describe("FounderAuthenticationHttpHandler", () => {
  it("requires a non-empty exact origin and trusted proxy allowlist", () => {
    expect(() => createFounderAuthenticationHttpServer({
      sessions: { login: async () => null, loginWithLinkedIdentity: async () => null, resolve: () => null, revoke: () => false },
      allowedOrigins: new Set(),
      trustedProxyAddresses: new Set(["127.0.0.1"]),
    })).toThrow(/allowed origins and trusted proxy/);
  });

  it("rejects requests not arriving from an explicitly trusted socket peer", async () => {
    const harness = createHarness({ trustedProxyAddresses: new Set(["127.0.0.2"]) });
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: { Origin: ORIGIN, "Content-Type": "application/json" },
      body: JSON.stringify({ secret: "correct horse battery" }),
    });
    expect(response.status).toBe(403);
    expect(harness.calls).toHaveLength(0);
  });

  it("does not trust X-Forwarded-For as the source key", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: {
        Origin: ORIGIN,
        "Content-Type": "application/json",
        "X-Forwarded-For": "203.0.113.99",
      },
      body: JSON.stringify({ secret: "correct horse battery" }),
    });
    expect(response.status).toBe(200);
    expect(harness.calls[0].values[1]).toBe("127.0.0.1");
  });

  it("issues only an HttpOnly Secure SameSite=Strict host-only cookie", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: { Origin: ORIGIN, "Sec-Fetch-Site": "same-origin", "Content-Type": "application/json" },
      body: JSON.stringify({ secret: "correct horse battery" }),
    });
    expect(response.status).toBe(200);
    expect(response.body).toBe(JSON.stringify({ authenticated: true }));
    const cookie = response.headers["set-cookie"]?.[0] ?? "";
    expect(cookie).toContain(`${FOUNDER_AUTH_COOKIE}=${"b".repeat(64)}`);
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).not.toMatch(/Domain=/i);
    expect(response.body).not.toContain(TOKEN);
  });

  it("rejects disallowed origins and cross-site fetch metadata", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const badOrigin = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
      body: JSON.stringify({ secret: "correct horse battery" }),
    });
    const badFetch = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: { Origin: ORIGIN, "Sec-Fetch-Site": "cross-site", "Content-Type": "application/json" },
      body: JSON.stringify({ secret: "correct horse battery" }),
    });
    expect(badOrigin.status).toBe(403);
    expect(badFetch.status).toBe(403);
    expect(harness.calls).toHaveLength(0);
  });

  it("rejects extra fields and malformed or oversized login bodies", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const extra = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: { Origin: ORIGIN, "Content-Type": "application/json" },
      body: JSON.stringify({ secret: "correct horse battery", founderId: "attacker" }),
    });
    const invalid = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: { Origin: ORIGIN, "Content-Type": "application/json" },
      body: JSON.stringify({ secret: "short" }),
    });
    const oversized = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: { Origin: ORIGIN, "Content-Type": "application/json", "Content-Length": "3000" },
      body: "x".repeat(3000),
    });
    expect(extra.status).toBe(400);
    expect(invalid.status).toBe(400);
    expect(oversized.status).toBe(400);
    expect(harness.calls).toHaveLength(0);
  });

  it("resolves the session from the cookie without exposing internal session identifiers", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_SESSION_PATH, {
      method: "POST",
      headers: { Origin: ORIGIN, Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`, "Sec-Fetch-Site": "same-origin" },
    });
    expect(response.status).toBe(200);
    expect(JSON.parse(response.body)).toEqual({
      authenticated: true,
      founderId: "founder-1",
      authenticatedAt: 100,
      lastActiveAt: 200,
    });
    expect(response.body).not.toContain("session-internal");
  });

  it("rejects request bodies on session lookup and logout", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const session = await send(base, FOUNDER_AUTH_SESSION_PATH, {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ unexpected: true }),
    });
    const logout = await send(base, FOUNDER_AUTH_LOGOUT_PATH, {
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ unexpected: true }),
    });
    expect(session.status).toBe(400);
    expect(logout.status).toBe(400);
    expect(harness.calls).toHaveLength(0);
  });

  it("revokes the cookie session and clears the cookie on logout", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGOUT_PATH, {
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`,
      },
    });
    expect(response.status).toBe(200);
    expect(harness.calls.some((call) => call.kind === "revoke" && call.values[0] === TOKEN)).toBe(true);
    expect(response.headers["set-cookie"]?.[0]).toContain("Max-Age=0");
  });

  it("rejects absolute-form request targets before route matching", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const absoluteTarget = "https://command.example.test" + FOUNDER_AUTH_LOGIN_PATH;
    const response = await sendRawTarget(base, absoluteTarget, {
      Host: "command.example.test",
      Origin: ORIGIN,
      "Content-Type": "application/json",
    });
    expect(response.status).toBe(400);
    expect(response.body).toContain("Invalid request target");
    expect(harness.calls).toHaveLength(0);
  });

  it("rejects chunked login bodies above the byte limit without authenticating", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await sendChunked(base, FOUNDER_AUTH_LOGIN_PATH,
      ["x".repeat(1024), "x".repeat(1024), "x".repeat(1024)],
      { Origin: ORIGIN, "Content-Type": "application/json" });
    expect(response.status).toBe(400);
    expect(harness.calls).toHaveLength(0);
  });
  it("does not adopt a caller-supplied pre-authentication cookie during login", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`,
      },
      body: JSON.stringify({ secret: "correct horse battery" }),
    });
    const issuedCookie = response.headers["set-cookie"]?.[0] ?? "";
    expect(response.status).toBe(200);
    expect(issuedCookie).toContain(`${FOUNDER_AUTH_COOKIE}=${"b".repeat(64)}`);
    expect(issuedCookie).not.toContain(TOKEN);
    expect(harness.calls.some((call) => call.kind === "login")).toBe(true);
  });

  it("rejects replay of the same cookie after HTTP logout", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const logout = await send(base, FOUNDER_AUTH_LOGOUT_PATH, {
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`,
      },
    });
    const replay = await send(base, FOUNDER_AUTH_SESSION_PATH, {
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`,
      },
    });
    expect(logout.status).toBe(200);
    expect(replay.status).toBe(401);
    expect(JSON.parse(replay.body)).toEqual({ authenticated: false });
    expect(harness.calls.some((call) => call.kind === "revoke" && call.values[0] === TOKEN)).toBe(true);
    expect(harness.calls.some((call) => call.kind === "resolve" && call.values[0] === TOKEN)).toBe(true);
  });

  it("handles concurrent logout requests idempotently and rejects later replay", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const headers = {
      Origin: ORIGIN,
      "Sec-Fetch-Site": "same-origin",
      Cookie: `${FOUNDER_AUTH_COOKIE}=${TOKEN}`,
    };
    const [first, second] = await Promise.all([
      send(base, FOUNDER_AUTH_LOGOUT_PATH, { headers }),
      send(base, FOUNDER_AUTH_LOGOUT_PATH, { headers }),
    ]);
    const replay = await send(base, FOUNDER_AUTH_SESSION_PATH, { headers });
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(first.headers["set-cookie"]?.[0]).toContain("Max-Age=0");
    expect(second.headers["set-cookie"]?.[0]).toContain("Max-Age=0");
    expect(replay.status).toBe(401);
  });

  it("issues a purpose-bound proof only for a signed server request and rejects request replay", async () => {
    const harness = createHarness({ stepUp: true });
    active.push(harness.server);
    const base = await listen(harness.server);
    const body = JSON.stringify({
      secret: "correct horse battery",
      zaloSessionDigest: "c".repeat(64),
    });
    const timestamp = Date.now();
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderStepUpServiceRequest(
      STEP_UP_KEY, "POST", FOUNDER_AUTH_ZALO_STEP_UP_PATH, timestamp, nonce, body,
    );
    const headers = {
      "Content-Type": "application/json",
      "X-MysticOS-Step-Up-Timestamp": String(timestamp),
      "X-MysticOS-Step-Up-Nonce": nonce,
      "X-MysticOS-Step-Up-Signature": signature,
    };
    const accepted = await send(base, FOUNDER_AUTH_ZALO_STEP_UP_PATH, { headers, body });
    expect(accepted.status).toBe(200);
    expect(JSON.parse(accepted.body)).toEqual({ proof: "signed-founder-proof" });
    expect(harness.stepUpCalls).toEqual([[
      "correct horse battery", "zalo-step-up:127.0.0.1", "c".repeat(64),
    ]]);

    const replay = await send(base, FOUNDER_AUTH_ZALO_STEP_UP_PATH, { headers, body });
    expect(replay.status).toBe(401);
    expect(harness.stepUpCalls).toHaveLength(1);
  });

  it("rejects unsigned or altered Founder step-up service requests", async () => {
    const harness = createHarness({ stepUp: true });
    active.push(harness.server);
    const base = await listen(harness.server);
    const body = JSON.stringify({
      secret: "correct horse battery",
      zaloSessionDigest: "d".repeat(64),
    });
    const response = await send(base, FOUNDER_AUTH_ZALO_STEP_UP_PATH, {
      headers: {
        "Content-Type": "application/json",
        "X-MysticOS-Step-Up-Timestamp": String(Date.now()),
        "X-MysticOS-Step-Up-Nonce": randomBytes(32).toString("hex"),
        "X-MysticOS-Step-Up-Signature": "A".repeat(43),
      },
      body,
    });
    expect(response.status).toBe(401);
    expect(harness.stepUpCalls).toHaveLength(0);
  });

  it("issues a Founder session only for a signed, one-time Zalo linked-identity request", async () => {
    const harness = createHarness({ stepUp: true });
    active.push(harness.server);
    const base = await listen(harness.server);
    const body = JSON.stringify({ founderIdentityId: "founder-1", zaloUserId: "zalo-user-1" });
    const timestamp = Date.now();
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderStepUpServiceRequest(
      STEP_UP_KEY, "POST", FOUNDER_AUTH_ZALO_LOGIN_PATH, timestamp, nonce, body,
    );
    const headers = {
      "Content-Type": "application/json",
      "X-MysticOS-Step-Up-Timestamp": String(timestamp),
      "X-MysticOS-Step-Up-Nonce": nonce,
      "X-MysticOS-Step-Up-Signature": signature,
    };
    const accepted = await send(base, FOUNDER_AUTH_ZALO_LOGIN_PATH, { headers, body });
    expect(accepted.status).toBe(200);
    expect(JSON.parse(accepted.body)).toEqual({ sessionToken: "c".repeat(64) });
    expect(harness.calls.some(call => call.kind === "zaloLogin" &&
      call.values[0] === "founder-1")).toBe(true);

    const replay = await send(base, FOUNDER_AUTH_ZALO_LOGIN_PATH, { headers, body });
    expect(replay.status).toBe(401);
  });

  it("confirms Founder logout only after the same bearer token no longer resolves", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGOUT_PATH, {
      headers: { Origin: ORIGIN, Cookie: `__Host-mysticos_founder_session=${TOKEN}` },
    });
    expect(response.status).toBe(200);
    expect(JSON.parse(response.body)).toEqual({ authenticated: false, revoked: true });
    expect(harness.calls.filter(call => call.kind === "revoke" || call.kind === "resolve"))
      .toEqual([
        { kind: "revoke", values: [TOKEN] },
        { kind: "resolve", values: [TOKEN] },
      ]);
    expect(response.headers["set-cookie"]?.[0]).toContain("Max-Age=0");
  });

  it("rejects a successful-looking logout when the Founder token still resolves", async () => {
    const harness = createHarness({ revokeFails: true });
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGOUT_PATH, {
      headers: { Origin: ORIGIN, Cookie: `__Host-mysticos_founder_session=${TOKEN}` },
    });
    expect(response.status).toBe(503);
    expect(JSON.parse(response.body)).toEqual({ authenticated: false, revoked: false });
    expect(harness.calls.some(call => call.kind === "resolve" &&
      call.values[0] === TOKEN)).toBe(true);
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("does not claim or clear Founder logout when post-revoke verification is unavailable", async () => {
    const harness = createHarness({ resolveFails: true });
    active.push(harness.server);
    const base = await listen(harness.server);
    const response = await send(base, FOUNDER_AUTH_LOGOUT_PATH, {
      headers: { Origin: ORIGIN, Cookie: `__Host-mysticos_founder_session=${TOKEN}` },
    });
    expect(response.status).toBe(503);
    expect(JSON.parse(response.body)).toEqual({ authenticated: false, revoked: false });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects unknown routes and wrong methods", async () => {
    const harness = createHarness();
    active.push(harness.server);
    const base = await listen(harness.server);
    const unknown = await send(base, "/__mysticos/founder-auth/admin", {
      headers: { Origin: ORIGIN },
    });
    const wrongMethod = await send(base, FOUNDER_AUTH_LOGIN_PATH, {
      method: "GET",
      headers: { Origin: ORIGIN },
    });
    expect(unknown.status).toBe(404);
    expect(wrongMethod.status).toBe(405);
  });
});
