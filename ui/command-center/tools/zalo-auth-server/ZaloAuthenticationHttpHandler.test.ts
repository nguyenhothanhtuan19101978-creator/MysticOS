import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createZaloAuthenticationHttpHandler } from "./ZaloAuthenticationHttpHandler.js";
import type { ZaloOAuthService, ZaloUserProfile } from "./ZaloOAuthService.js";
import { SqliteZaloAuthenticationStore } from "./ZaloAuthenticationStore.js";

const origin = "https://mysticos.example.com";
const profile: ZaloUserProfile = {
  id: "user-123",
  name: "Mystic User",
  pictureUrl: "https://example.com/avatar.png",
  isSensitive: false,
};

describe("Zalo authentication HTTP handler", () => {
  const servers: ReturnType<typeof createZaloAuthenticationHttpHandler>[] = [];
  const stores: SqliteZaloAuthenticationStore[] = [];
  const directories: string[] = [];
  afterEach(async () => {
    await Promise.all(servers.splice(0).map(server =>
      new Promise<void>(resolve => server.close(() => resolve())),
    ));
    stores.splice(0).forEach(store => store.close());
    directories.splice(0).forEach(directory => rmSync(directory, { recursive: true, force: true }));
  });

  async function start(
    oauthOverrides: Partial<ZaloOAuthService> = {},
    now: () => number = Date.now,
  ) {
    const oauth = {
      buildAuthorizationUrl: (state: string, challenge: string) => {
        const url = new URL("https://oauth.zaloapp.com/v4/permission");
        url.searchParams.set("state", state);
        url.searchParams.set("code_challenge", challenge);
        return url.toString();
      },
      exchangeAuthorizationCode: async () => profile,
      ...oauthOverrides,
    } as ZaloOAuthService;
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-auth-"));
    directories.push(directory);
    const store = new SqliteZaloAuthenticationStore(join(directory, "auth.sqlite"), Buffer.alloc(32, 7));
    stores.push(store);
    const server = createZaloAuthenticationHttpHandler({
      oauth,
      allowedOrigins: new Set([origin]),
      trustedProxyAddresses: new Set(["127.0.0.1"]),
      callbackOrigin: origin,
      store,
      now,
    });
    servers.push(server);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Missing test server address");
    return "http://127.0.0.1:" + address.port;
  }

  it("performs state-bound login, issues an HttpOnly session, and revokes it on logout", async () => {
    const base = await start();
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    expect(login.status).toBe(302);
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const authorization = new URL(login.headers.get("location")!);
    const state = authorization.searchParams.get("state")!;
    const challenge = authorization.searchParams.get("code_challenge")!;
    expect(authorization.hostname).toBe("oauth.zaloapp.com");
    const oauthSetCookie = login.headers.getSetCookie()[0];
    expect(oauthSetCookie).toContain("Path=/");
    expect(oauthSetCookie).toContain("HttpOnly");
    expect(oauthSetCookie).toContain("Secure");
    expect(oauthSetCookie).toContain("SameSite=Lax");
    expect(oauthSetCookie).toContain("Max-Age=600");

    const callback = await fetch(
      base + "/__mysticos/zalo/callback?code=one-time-code&state=" +
        encodeURIComponent(state) + "&code_challenge=" + encodeURIComponent(challenge),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(callback.status).toBe(302);
    expect(callback.headers.get("location")).toBe(origin + "/");
    const callbackCookies = callback.headers.getSetCookie();
    expect(callbackCookies.some(value =>
      value.startsWith("__Host-MysticOS-Zalo-OAuth=") && value.includes("Max-Age=0"),
    )).toBe(true);
    const sessionSetCookie = callbackCookies.find(value =>
      value.startsWith("__Host-MysticOS-Zalo-Session="),
    )!;
    expect(sessionSetCookie).toContain("Path=/");
    expect(sessionSetCookie).toContain("HttpOnly");
    expect(sessionSetCookie).toContain("Secure");
    expect(sessionSetCookie).toContain("SameSite=Lax");
    expect(sessionSetCookie).toContain("Max-Age=43200");
    const sessionCookie = sessionSetCookie.split(";")[0];
    expect(sessionCookie.split("=")[1]).toMatch(/^[A-Za-z0-9_-]{40,}$/);

    const session = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: sessionCookie },
    });
    expect(await session.json()).toMatchObject({
      authenticated: true,
      user: { id: "user-123", name: "Mystic User" },
    });

    const logout = await fetch(base + "/__mysticos/zalo/logout", {
      method: "POST",
      headers: { Origin: origin, Cookie: sessionCookie },
    });
    expect(logout.status).toBe(200);
    expect(logout.headers.getSetCookie().some(value =>
      value.startsWith("__Host-MysticOS-Zalo-Session=") && value.includes("Max-Age=0"),
    )).toBe(true);
    const afterLogout = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: sessionCookie },
    });
    expect(await afterLogout.json()).toEqual({ authenticated: false, user: null });
  });

  it("rejects callback state mismatch and consumes a valid state only once", async () => {
    const base = await start();
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const cookie = login.headers.getSetCookie()[0].split(";")[0];
    const auth = new URL(login.headers.get("location")!);
    const state = auth.searchParams.get("state")!;
    const challenge = auth.searchParams.get("code_challenge")!;

    const mismatch = await fetch(
      base + "/__mysticos/zalo/callback?code=code&state=wrong&code_challenge=" + challenge,
      { headers: { Cookie: cookie } },
    );
    expect(mismatch.status).toBe(400);

    const callbackUrl = base + "/__mysticos/zalo/callback?code=code&state=" +
      state + "&code_challenge=" + challenge;
    const accepted = await fetch(callbackUrl, { redirect: "manual", headers: { Cookie: cookie } });
    expect(accepted.status).toBe(302);
    const replay = await fetch(callbackUrl, { headers: { Cookie: cookie } });
    expect(replay.status).toBe(400);
  });


  it("rejects a callback with a mismatched PKCE challenge and consumes the pending state", async () => {
    const base = await start();
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const cookie = login.headers.getSetCookie()[0].split(";")[0];
    const auth = new URL(login.headers.get("location")!);
    const state = auth.searchParams.get("state")!;
    const challenge = auth.searchParams.get("code_challenge")!;

    const rejected = await fetch(
      base + "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state) + "&code_challenge=" + encodeURIComponent("wrong-" + challenge),
      { redirect: "manual", headers: { Cookie: cookie } },
    );
    expect(rejected.status).toBe(400);

    const replay = await fetch(
      base + "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state) + "&code_challenge=" + encodeURIComponent(challenge),
      { redirect: "manual", headers: { Cookie: cookie } },
    );
    expect(replay.status).toBe(400);
  });

  it("rejects an expired OAuth state", async () => {
    let timestamp = Date.now();
    const base = await start({}, () => timestamp);
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const cookie = login.headers.getSetCookie()[0].split(";")[0];
    const auth = new URL(login.headers.get("location")!);
    const state = auth.searchParams.get("state")!;
    const challenge = auth.searchParams.get("code_challenge")!;

    timestamp += 10 * 60 * 1000 + 1;
    const callback = await fetch(
      base + "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state) + "&code_challenge=" + encodeURIComponent(challenge),
      { redirect: "manual", headers: { Cookie: cookie } },
    );
    expect(callback.status).toBe(400);
  });

  it("does not create a session when the provider token exchange fails", async () => {
    const base = await start({
      exchangeAuthorizationCode: async () => {
        throw new Error("provider failure");
      },
    });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const cookie = login.headers.getSetCookie()[0].split(";")[0];
    const auth = new URL(login.headers.get("location")!);
    const state = auth.searchParams.get("state")!;
    const challenge = auth.searchParams.get("code_challenge")!;

    const callback = await fetch(
      base + "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state) + "&code_challenge=" + encodeURIComponent(challenge),
      { redirect: "manual", headers: { Cookie: cookie } },
    );
    expect(callback.status).toBe(502);
    expect(callback.headers.getSetCookie().some(value =>
      value.startsWith("__Host-MysticOS-Zalo-Session="),
    )).toBe(false);
  });

  it("expires a previously issued session", async () => {
    let timestamp = Date.now();
    const base = await start({}, () => timestamp);
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const auth = new URL(login.headers.get("location")!);
    const state = auth.searchParams.get("state")!;
    const challenge = auth.searchParams.get("code_challenge")!;

    const callback = await fetch(
      base + "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state) + "&code_challenge=" + encodeURIComponent(challenge),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(callback.status).toBe(302);
    const sessionCookie = callback.headers.getSetCookie()
      .find(value => value.startsWith("__Host-MysticOS-Zalo-Session="))!
      .split(";")[0];

    timestamp += 12 * 60 * 60 * 1000 + 1;
    const session = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: sessionCookie },
    });
    expect(await session.json()).toEqual({ authenticated: false, user: null });
  });


  it("rate limits login requests and resets the fixed window", async () => {
    let timestamp = Date.now();
    const base = await start({}, () => timestamp);
    for (let index = 0; index < 60; index += 1) {
      const response = await fetch(base + "/__mysticos/zalo/login", {
        redirect: "manual",
        headers: { Origin: origin },
      });
      expect(response.status).toBe(302);
    }

    const limited = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");

    timestamp += 60 * 1000;
    const recovered = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    expect(recovered.status).toBe(302);
  });


  it("does not let rejected cross-origin login attempts consume the login quota", async () => {
    const base = await start();
    for (let index = 0; index < 60; index += 1) {
      const rejected = await fetch(base + "/__mysticos/zalo/login", {
        redirect: "manual",
        headers: { Origin: "https://attacker.example" },
      });
      expect(rejected.status).toBe(403);
    }

    const legitimate = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    expect(legitimate.status).toBe(302);
  });

  it("rate limits callback attempts before state processing", async () => {
    const base = await start();
    for (let index = 0; index < 120; index += 1) {
      const response = await fetch(base + "/__mysticos/zalo/callback?state=invalid&code=invalid", {
        redirect: "manual",
      });
      expect(response.status).toBe(400);
    }

    const limited = await fetch(
      base + "/__mysticos/zalo/callback?state=invalid&code=invalid",
      { redirect: "manual" },
    );
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("returns a controlled 503 when the persistent store becomes unavailable", async () => {
    const base = await start();
    const store = stores.pop()!;
    store.close();

    const response = await fetch(base + "/__mysticos/zalo/session");
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "Zalo authentication service is temporarily unavailable",
    });
  });

  it("rejects logout from an untrusted origin", async () => {
    const base = await start();
    const response = await fetch(base + "/__mysticos/zalo/logout", {
      method: "POST",
      headers: { Origin: "https://attacker.example" },
    });
    expect(response.status).toBe(403);
  });
});
