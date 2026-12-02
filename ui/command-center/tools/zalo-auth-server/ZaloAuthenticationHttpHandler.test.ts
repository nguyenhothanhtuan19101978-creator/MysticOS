import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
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
    await Promise.all(
      servers
        .splice(0)
        .map(
          (server) =>
            new Promise<void>((resolve) => server.close(() => resolve())),
        ),
    );
    stores.splice(0).forEach((store) => store.close());
    directories
      .splice(0)
      .forEach((directory) =>
        rmSync(directory, { recursive: true, force: true }),
      );
  });

  async function start(
    oauthOverrides: Partial<ZaloOAuthService> = {},
    now: () => number = Date.now,
    stepUp?: {
      adapter: {
        verify: (proof: string, digest: string) => Promise<string | null>;
      };
      requestProof: (secret: string, digest: string) => Promise<string | null>;
      requestFounderSession?: (
        zaloUserId: string,
        founderIdentityId: string,
      ) => Promise<string | null>;
      revokeFounderSession?: (sessionToken: string) => Promise<void>;
    },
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
    const store = new SqliteZaloAuthenticationStore(
      join(directory, "auth.sqlite"),
      Buffer.alloc(32, 7),
    );
    stores.push(store);
    const server = createZaloAuthenticationHttpHandler({
      oauth,
      allowedOrigins: new Set([origin]),
      trustedProxyAddresses: new Set(["127.0.0.1"]),
      callbackOrigin: origin,
      store,
      stepUp,
      now,
    });
    servers.push(server);
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing test server address");
    return "http://127.0.0.1:" + address.port;
  }

  it("pairs a phone OAuth callback to one desktop browser and consumes the resulting session once", async () => {
    const base = await start();
    const created = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    expect(created.status).toBe(201);
    const { pairingUrl } = (await created.json()) as { pairingUrl: string };
    const pairingCode = new URL(pairingUrl).searchParams.get("code")!;
    expect(pairingUrl).toContain("/__mysticos/zalo/pair/start?");
    expect(pairingCode).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const desktopCookie = created.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Pairing="))!
      .split(";")[0];

    const phoneStart = await fetch(
      base +
        "/__mysticos/zalo/pair/start?code=" +
        encodeURIComponent(pairingCode),
      { redirect: "manual" },
    );
    expect(phoneStart.status).toBe(302);
    const oauthCookie = phoneStart.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-OAuth="))!
      .split(";")[0];
    const state = new URL(phoneStart.headers.get("location")!).searchParams.get(
      "state",
    )!;

    const phoneCallback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=phone-code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(phoneCallback.status).toBe(302);
    expect(phoneCallback.headers.get("location")).toBe(
      origin + "/?zalo_pair=complete",
    );
    expect(
      phoneCallback.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-MysticOS-Zalo-Session=")),
    ).toBe(false);

    const desktopPoll = await fetch(base + "/__mysticos/zalo/pairing/status", {
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie: desktopCookie,
      },
    });
    expect(desktopPoll.status).toBe(200);
    const result = await desktopPoll.json();
    expect(result).toMatchObject({
      status: "complete",
      authenticated: true,
      user: { id: profile.id, name: profile.name },
    });
    const desktopSessionCookie = desktopPoll.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Session="))!
      .split(";")[0];
    expect(
      desktopPoll.headers
        .getSetCookie()
        .some(
          (value) =>
            value.startsWith("__Host-MysticOS-Zalo-Pairing=") &&
            value.includes("Max-Age=0"),
        ),
    ).toBe(true);

    const session = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: desktopSessionCookie },
    });
    expect(await session.json()).toMatchObject({
      authenticated: true,
      founderLinked: false,
      user: { id: profile.id },
    });

    const replay = await fetch(base + "/__mysticos/zalo/pairing/status", {
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie: desktopCookie,
      },
    });
    expect(await replay.json()).toEqual({ status: "expired" });
  });

  it("keeps a paired QR challenge available when the previous Founder session cannot be revoked", async () => {
    const revokeFounderSession = vi.fn(async () => {
      throw new Error("Founder Auth unavailable");
    });
    const base = await start({}, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const created = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    const createdPayload = (await created.json()) as { pairingUrl: string };
    const pairingCode = new URL(createdPayload.pairingUrl).searchParams.get(
      "code",
    )!;
    const desktopCookie = created.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Pairing="))!
      .split(";")[0];
    const phoneStart = await fetch(
      base +
        "/__mysticos/zalo/pair/start?code=" +
        encodeURIComponent(pairingCode),
      { redirect: "manual" },
    );
    const oauthCookie = phoneStart.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-OAuth="))!
      .split(";")[0];
    const state = new URL(phoneStart.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=phone-code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(callback.status).toBe(302);

    const blocked = await fetch(base + "/__mysticos/zalo/pairing/status", {
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie:
          desktopCookie + "; __Host-mysticos_founder_session=" + "a".repeat(64),
      },
    });
    expect(blocked.status).toBe(503);
    expect(revokeFounderSession).toHaveBeenCalledTimes(1);

    const retry = await fetch(base + "/__mysticos/zalo/pairing/status", {
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie: desktopCookie,
      },
    });
    expect(retry.status).toBe(200);
    expect(await retry.json()).toMatchObject({
      status: "complete",
      authenticated: true,
      user: { id: profile.id },
    });
  });

  it("performs state-bound login, issues an HttpOnly session, and revokes linked Founder and Zalo sessions on logout", async () => {
    const revokeFounderSession = vi.fn(async () => {});
    const base = await start({}, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    expect(login.status).toBe(302);
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const authorization = new URL(login.headers.get("location")!);
    const state = authorization.searchParams.get("state")!;
    const challenge = authorization.searchParams.get("code_challenge")!;
    expect(challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(authorization.hostname).toBe("oauth.zaloapp.com");
    const oauthSetCookie = login.headers.getSetCookie()[0];
    expect(oauthSetCookie).toContain("Path=/");
    expect(oauthSetCookie).toContain("HttpOnly");
    expect(oauthSetCookie).toContain("Secure");
    expect(oauthSetCookie).toContain("SameSite=Lax");
    expect(oauthSetCookie).toContain("Max-Age=600");

    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=one-time-code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(callback.status).toBe(302);
    expect(callback.headers.get("location")).toBe(origin + "/");
    const callbackCookies = callback.headers.getSetCookie();
    expect(
      callbackCookies.some(
        (value) =>
          value.startsWith("__Host-MysticOS-Zalo-OAuth=") &&
          value.includes("Max-Age=0"),
      ),
    ).toBe(true);
    const sessionSetCookie = callbackCookies.find((value) =>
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
      founderLinked: false,
      user: { id: "user-123", name: "Mystic User" },
    });

    const founderToken = "a".repeat(64);
    const logout = await fetch(base + "/__mysticos/zalo/logout", {
      method: "POST",
      headers: {
        Origin: origin,
        Cookie:
          sessionCookie + "; __Host-mysticos_founder_session=" + founderToken,
      },
    });
    expect(logout.status).toBe(200);
    expect(await logout.json()).toEqual({
      authenticated: false,
      founderRevoked: true,
    });
    expect(revokeFounderSession).toHaveBeenCalledWith(founderToken);
    expect(
      logout.headers
        .getSetCookie()
        .some(
          (value) =>
            value.startsWith("__Host-MysticOS-Zalo-Session=") &&
            value.includes("Max-Age=0"),
        ),
    ).toBe(true);
    expect(
      logout.headers
        .getSetCookie()
        .some(
          (value) =>
            value.startsWith("__Host-mysticos_founder_session=") &&
            value.includes("Max-Age=0"),
        ),
    ).toBe(true);
    const afterLogout = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: sessionCookie },
    });
    expect(await afterLogout.json()).toEqual({
      authenticated: false,
      user: null,
    });
  });

  it("reports Founder logout as unconfirmed when the remote Founder service is unavailable", async () => {
    const revokeFounderSession = vi.fn(async () => {
      throw new Error("Founder Auth unavailable");
    });
    const base = await start({}, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const founderToken = "f".repeat(64);
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const state = new URL(login.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    const sessionCookie = callback.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Session="))!
      .split(";")[0];
    expect(sessionCookie.split("=")[1]).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const logout = await fetch(base + "/__mysticos/zalo/logout", {
      method: "POST",
      headers: {
        Origin: origin,
        Cookie:
          sessionCookie + "; __Host-mysticos_founder_session=" + founderToken,
      },
    });
    expect(logout.status).toBe(200);
    expect(await logout.json()).toEqual({
      authenticated: false,
      founderRevoked: false,
    });
    expect(revokeFounderSession).toHaveBeenCalledWith(founderToken);
    expect(
      logout.headers
        .getSetCookie()
        .some(
          (value) =>
            value.startsWith("__Host-MysticOS-Zalo-Session=") &&
            value.includes("Max-Age=0"),
        ),
    ).toBe(true);
  });

  it("does not claim Founder revocation when logout receives duplicate Founder cookies", async () => {
    const revokeFounderSession = vi.fn(async () => {});
    const base = await start({}, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const state = new URL(login.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    const sessionCookie = callback.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Session="))!
      .split(";")[0];
    const logout = await fetch(base + "/__mysticos/zalo/logout", {
      method: "POST",
      headers: {
        Origin: origin,
        Cookie:
          sessionCookie +
          "; __Host-mysticos_founder_session=" +
          "a".repeat(64) +
          "; __Host-mysticos_founder_session=" +
          "b".repeat(64),
      },
    });
    expect(logout.status).toBe(200);
    expect(await logout.json()).toEqual({
      authenticated: false,
      founderRevoked: false,
    });
    expect(revokeFounderSession).not.toHaveBeenCalled();
  });

  it("requires a live Zalo session, freshly re-enters the Founder secret, and verifies proof without exposing identity", async () => {
    const verify = vi.fn(async (proof: string, digest: string) =>
      proof === "server-signed-proof" && /^[a-f0-9]{64}$/.test(digest)
        ? "FOUNDER-001"
        : null,
    );
    const requestProof = vi.fn(async (secret: string, digest: string) =>
      secret === "correct horse battery staple" && /^[a-f0-9]{64}$/.test(digest)
        ? "server-signed-proof"
        : null,
    );
    const base = await start({}, Date.now, {
      adapter: { verify },
      requestProof,
    });
    const store = stores[stores.length - 1];
    const sessionToken = randomBytes(32).toString("base64url");
    const sessionDigest = createHash("sha256")
      .update(sessionToken)
      .digest("hex");
    store.createSession(sessionDigest, profile, Date.now() + 60_000);

    const response = await fetch(base + "/__mysticos/zalo/founder-step-up", {
      method: "POST",
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken,
      },
      body: JSON.stringify({ secret: "correct horse battery staple" }),
    });
    expect(response.status).toBe(200);
    const responseBody = await response.json();
    expect(responseBody).toEqual({ linked: true, alreadyLinked: false });
    expect(store.getLinkedFounderIdentity(profile.id)).toBe("FOUNDER-001");
    expect(requestProof).toHaveBeenCalledWith(
      "correct horse battery staple",
      sessionDigest,
    );
    expect(verify).toHaveBeenCalledWith("server-signed-proof", sessionDigest);
    const sessionResponse = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken },
    });
    expect(await sessionResponse.json()).toMatchObject({
      authenticated: true,
      founderLinked: true,
      user: { id: profile.id },
    });
    expect(JSON.stringify(responseBody)).not.toContain("FOUNDER-001");
  });

  it("rejects a missing Zalo session and cross-origin step-up before contacting Founder Auth", async () => {
    const requestProof = vi.fn(async () => "server-signed-proof");
    const verify = vi.fn(async () => "FOUNDER-001");
    const base = await start({}, Date.now, {
      adapter: { verify },
      requestProof,
    });
    const missingSession = await fetch(
      base + "/__mysticos/zalo/founder-step-up",
      {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify({ secret: "correct horse battery staple" }),
      },
    );
    const crossOrigin = await fetch(base + "/__mysticos/zalo/founder-step-up", {
      method: "POST",
      headers: {
        Origin: "https://attacker.example",
        "Content-Type": "application/json",
        Cookie:
          "__Host-MysticOS-Zalo-Session=" +
          randomBytes(32).toString("base64url"),
      },
      body: JSON.stringify({ secret: "correct horse battery staple" }),
    });
    expect(missingSession.status).toBe(401);
    expect(crossOrigin.status).toBe(403);
    expect(requestProof).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
  });

  it("does not consume a Founder proof if the Zalo session is revoked during the issuer exchange", async () => {
    const storeRef: { current: SqliteZaloAuthenticationStore | undefined } = {
      current: undefined,
    };
    const requestProof = vi.fn(async (_secret: string, digest: string) => {
      storeRef.current!.deleteSession(digest);
      return "server-signed-proof";
    });
    const verify = vi.fn(async () => "FOUNDER-001");
    const base = await start({}, Date.now, {
      adapter: { verify },
      requestProof,
    });
    storeRef.current = stores[stores.length - 1];
    const sessionToken = randomBytes(32).toString("base64url");
    const sessionDigest = createHash("sha256")
      .update(sessionToken)
      .digest("hex");
    storeRef.current!.createSession(
      sessionDigest,
      profile,
      Date.now() + 60_000,
    );

    const response = await fetch(base + "/__mysticos/zalo/founder-step-up", {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken,
      },
      body: JSON.stringify({ secret: "correct horse battery staple" }),
    });
    expect(response.status).toBe(401);
    expect(verify).not.toHaveBeenCalled();
  });

  it("does not report step-up success if the Zalo session is revoked during proof verification", async () => {
    const storeRef: { current: SqliteZaloAuthenticationStore | undefined } = {
      current: undefined,
    };
    const requestProof = vi.fn(async () => "server-signed-proof");
    const verify = vi.fn(async (_proof: string, digest: string) => {
      storeRef.current!.deleteSession(digest);
      return "FOUNDER-001";
    });
    const base = await start({}, Date.now, {
      adapter: { verify },
      requestProof,
    });
    storeRef.current = stores[stores.length - 1];
    const sessionToken = randomBytes(32).toString("base64url");
    const sessionDigest = createHash("sha256")
      .update(sessionToken)
      .digest("hex");
    storeRef.current!.createSession(
      sessionDigest,
      profile,
      Date.now() + 60_000,
    );

    const response = await fetch(base + "/__mysticos/zalo/founder-step-up", {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken,
      },
      body: JSON.stringify({ secret: "correct horse battery staple" }),
    });
    expect(response.status).toBe(401);
    expect(verify).toHaveBeenCalledTimes(1);
  });

  it("revokes a newly minted Founder session if the Zalo session expires during handoff", async () => {
    const storeRef: { current: SqliteZaloAuthenticationStore | undefined } = {
      current: undefined,
    };
    const sessionToken = randomBytes(32).toString("base64url");
    const sessionDigest = createHash("sha256")
      .update(sessionToken)
      .digest("hex");
    const revokeFounderSession = vi.fn(async () => {});
    const base = await start({}, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      requestFounderSession: async () => {
        storeRef.current!.deleteSession(sessionDigest);
        return "f".repeat(64);
      },
      revokeFounderSession,
    });
    storeRef.current = stores[stores.length - 1];
    storeRef.current!.createSession(
      sessionDigest,
      profile,
      Date.now() + 60_000,
    );
    storeRef.current!.linkFounderIdentity(
      profile.id,
      "FOUNDER-001",
      Date.now(),
    );

    const response = await fetch(base + "/__mysticos/zalo/founder-login", {
      method: "POST",
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken,
      },
    });
    expect(response.status).toBe(401);
    expect(revokeFounderSession).toHaveBeenCalledWith("f".repeat(64));
    expect(
      response.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-mysticos_founder_session=")),
    ).toBe(false);
  });

  it("rejects duplicate OAuth cookies and callback parameters without consuming state, and rejects duplicate session cookies", async () => {
    const base = await start();
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const authorization = new URL(login.headers.get("location")!);
    const state = authorization.searchParams.get("state")!;
    const callbackUrl =
      base +
      "/__mysticos/zalo/callback?code=one-time-code&state=" +
      encodeURIComponent(state);

    const duplicateCookie = await fetch(callbackUrl, {
      redirect: "manual",
      headers: { Cookie: oauthCookie + "; " + oauthCookie },
    });
    expect(duplicateCookie.status).toBe(400);

    const duplicateState = await fetch(
      base +
        "/__mysticos/zalo/callback?code=one-time-code&state=" +
        encodeURIComponent(state) +
        "&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(duplicateState.status).toBe(400);

    const accepted = await fetch(callbackUrl, {
      redirect: "manual",
      headers: { Cookie: oauthCookie },
    });
    expect(accepted.status).toBe(302);
    const sessionCookie = accepted.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Session="))!
      .split(";")[0];

    const duplicateSession = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: sessionCookie + "; " + sessionCookie },
    });
    expect(await duplicateSession.json()).toEqual({
      authenticated: false,
      user: null,
    });

    const validSession = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: sessionCookie },
    });
    expect(await validSession.json()).toMatchObject({
      authenticated: true,
      user: { id: profile.id },
    });

    const duplicateLogout = await fetch(base + "/__mysticos/zalo/logout", {
      method: "POST",
      headers: { Origin: origin, Cookie: sessionCookie + "; " + sessionCookie },
    });
    expect(duplicateLogout.status).toBe(200);
    const stillValid = await fetch(base + "/__mysticos/zalo/session", {
      headers: { Cookie: sessionCookie },
    });
    expect(await stillValid.json()).toMatchObject({
      authenticated: true,
      user: { id: profile.id },
    });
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
    const mismatch = await fetch(
      base + "/__mysticos/zalo/callback?code=code&state=wrong",
      { headers: { Cookie: cookie } },
    );
    expect(mismatch.status).toBe(400);

    const callbackUrl =
      base + "/__mysticos/zalo/callback?code=code&state=" + state;
    const accepted = await fetch(callbackUrl, {
      redirect: "manual",
      headers: { Cookie: cookie },
    });
    expect(accepted.status).toBe(302);
    const replay = await fetch(callbackUrl, { headers: { Cookie: cookie } });
    expect(replay.status).toBe(400);
  });

  it("revokes the previous Founder session before completing a Zalo account switch", async () => {
    const events: string[] = [];
    const exchangeAuthorizationCode = vi.fn(async () => {
      events.push("exchange");
      return profile;
    });
    const revokeFounderSession = vi.fn(async () => {
      events.push("revoke");
    });
    const base = await start({ exchangeAuthorizationCode }, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const state = new URL(login.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const oldFounderToken = "c".repeat(64);
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      {
        redirect: "manual",
        headers: {
          Cookie:
            oauthCookie +
            "; __Host-mysticos_founder_session=" +
            oldFounderToken,
        },
      },
    );

    expect(callback.status).toBe(302);
    expect(events).toEqual(["exchange", "revoke"]);
    expect(revokeFounderSession).toHaveBeenCalledWith(oldFounderToken);
    const cookies = callback.headers.getSetCookie();
    expect(
      cookies.some(
        (value) =>
          value.startsWith("__Host-mysticos_founder_session=") &&
          value.includes("Max-Age=0"),
      ),
    ).toBe(true);
    expect(
      cookies.some((value) =>
        value.startsWith("__Host-MysticOS-Zalo-Session="),
      ),
    ).toBe(true);
  });

  it("fails closed and preserves the old Founder cookie when account-switch revocation fails", async () => {
    const oldFounderToken = "d".repeat(64);
    const revokeFounderSession = vi.fn(async () => {
      throw new Error("Founder Auth unavailable");
    });
    const base = await start({}, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const state = new URL(login.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      {
        redirect: "manual",
        headers: {
          Cookie:
            oauthCookie +
            "; __Host-mysticos_founder_session=" +
            oldFounderToken,
        },
      },
    );

    expect(callback.status).toBe(502);
    expect(revokeFounderSession).toHaveBeenCalledWith(oldFounderToken);
    const cookies = callback.headers.getSetCookie();
    expect(
      cookies.some((value) =>
        value.startsWith("__Host-MysticOS-Zalo-Session="),
      ),
    ).toBe(false);
    expect(
      cookies.some(
        (value) =>
          value.startsWith("__Host-mysticos_founder_session=") &&
          value.includes("Max-Age=0"),
      ),
    ).toBe(false);
  });

  it("rejects ambiguous or malformed prior Founder cookies during Zalo account switch", async () => {
    const revokeFounderSession = vi.fn(async () => {});
    const base = await start({}, Date.now, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const state = new URL(login.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const malformed = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      {
        redirect: "manual",
        headers: {
          Cookie:
            oauthCookie +
            "; __Host-mysticos_founder_session=not-a-session-token",
        },
      },
    );
    expect(malformed.status).toBe(502);
    expect(revokeFounderSession).not.toHaveBeenCalled();
    expect(
      malformed.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-MysticOS-Zalo-Session=")),
    ).toBe(false);

    const secondLogin = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const secondOauthCookie = secondLogin.headers
      .getSetCookie()[0]
      .split(";")[0];
    const secondState = new URL(
      secondLogin.headers.get("location")!,
    ).searchParams.get("state")!;
    const duplicate = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(secondState),
      {
        redirect: "manual",
        headers: {
          Cookie:
            secondOauthCookie +
            "; __Host-mysticos_founder_session=" +
            "e".repeat(64) +
            "; __Host-mysticos_founder_session=" +
            "f".repeat(64),
        },
      },
    );
    expect(duplicate.status).toBe(502);
    expect(revokeFounderSession).not.toHaveBeenCalled();
    expect(
      duplicate.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-MysticOS-Zalo-Session=")),
    ).toBe(false);
  });

  it("accepts the standard OAuth callback without an echoed PKCE challenge and exchanges with the stored verifier", async () => {
    const exchangeAuthorizationCode = vi.fn(async () => profile);
    const base = await start({ exchangeAuthorizationCode });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const cookie = login.headers.getSetCookie()[0].split(";")[0];
    const authorization = new URL(login.headers.get("location")!);
    const state = authorization.searchParams.get("state")!;
    const challenge = authorization.searchParams.get("code_challenge")!;

    expect(challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: cookie } },
    );
    expect(callback.status).toBe(302);
    expect(exchangeAuthorizationCode).toHaveBeenCalledWith(
      "code",
      expect.stringMatching(/^[A-Za-z0-9_-]{43}$/),
    );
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
    timestamp += 10 * 60 * 1000 + 1;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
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
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: cookie } },
    );
    expect(callback.status).toBe(502);
    expect(
      callback.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-MysticOS-Zalo-Session=")),
    ).toBe(false);
  });

  it("expires a previously issued session and revokes its orphaned Founder session", async () => {
    let timestamp = Date.now();
    const revokeFounderSession = vi.fn(async () => {});
    const base = await start({}, () => timestamp, {
      adapter: { verify: async () => null },
      requestProof: async () => null,
      revokeFounderSession,
    });
    const login = await fetch(base + "/__mysticos/zalo/login", {
      redirect: "manual",
      headers: { Origin: origin },
    });
    const oauthCookie = login.headers.getSetCookie()[0].split(";")[0];
    const auth = new URL(login.headers.get("location")!);
    const state = auth.searchParams.get("state")!;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(callback.status).toBe(302);
    const sessionCookie = callback.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Session="))!
      .split(";")[0];

    timestamp += 12 * 60 * 60 * 1000 + 1;
    const founderToken = "b".repeat(64);
    const session = await fetch(base + "/__mysticos/zalo/session", {
      headers: {
        Cookie:
          sessionCookie + "; __Host-mysticos_founder_session=" + founderToken,
      },
    });
    expect(await session.json()).toEqual({ authenticated: false, user: null });
    expect(revokeFounderSession).toHaveBeenCalledWith(founderToken);
    expect(
      session.headers
        .getSetCookie()
        .some(
          (value) =>
            value.startsWith("__Host-mysticos_founder_session=") &&
            value.includes("Max-Age=0"),
        ),
    ).toBe(true);
  });

  it("temporarily blocks only the failed Founder-link flow after five bad proofs and allows retry after the window", async () => {
    let timestamp = Date.now();
    const requestProof = vi.fn(async () => null);
    const base = await start({}, () => timestamp, {
      adapter: { verify: async () => null },
      requestProof,
    });
    const store = stores[stores.length - 1];
    const sessionToken = randomBytes(32).toString("base64url");
    const sessionDigest = createHash("sha256")
      .update(sessionToken)
      .digest("hex");
    store.createSession(sessionDigest, profile, timestamp + 60 * 60 * 1000);

    const attempt = (token = sessionToken) =>
      fetch(base + "/__mysticos/zalo/founder-step-up", {
        method: "POST",
        headers: {
          Origin: origin,
          "Sec-Fetch-Site": "same-origin",
          "Content-Type": "application/json",
          Cookie: "__Host-MysticOS-Zalo-Session=" + token,
        },
        body: JSON.stringify({ secret: "incorrect founder secret" }),
      });

    for (let index = 0; index < 5; index += 1) {
      expect((await attempt()).status).toBe(401);
    }
    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(requestProof).toHaveBeenCalledTimes(5);

    // A fresh Zalo session for the same Zalo identity cannot bypass the persisted lock.
    const secondToken = randomBytes(32).toString("base64url");
    const secondDigest = createHash("sha256").update(secondToken).digest("hex");
    store.createSession(secondDigest, profile, timestamp + 60 * 60 * 1000);
    expect((await attempt(secondToken)).status).toBe(429);
    expect(requestProof).toHaveBeenCalledTimes(5);

    // The ordinary Zalo session remains valid; only the link/step-up flow is throttled.
    expect(await store.getSession(sessionDigest, timestamp)).toEqual(profile);
    timestamp += 15 * 60 * 1000;
    expect((await attempt()).status).toBe(401);
    expect(requestProof).toHaveBeenCalledTimes(6);
  });

  it("clears failed Founder-link attempts after successful proof and keeps link throttling separate from Founder login", async () => {
    const requestProof = vi
      .fn(async () => null as string | null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValue("server-signed-proof");
    const base = await start({}, Date.now, {
      adapter: { verify: async () => "FOUNDER-001" },
      requestProof,
      requestFounderSession: async () => "a".repeat(64),
    });
    const store = stores[stores.length - 1];
    const sessionToken = randomBytes(32).toString("base64url");
    const sessionDigest = createHash("sha256")
      .update(sessionToken)
      .digest("hex");
    store.createSession(sessionDigest, profile, Date.now() + 60 * 60 * 1000);

    const linkAttempt = () =>
      fetch(base + "/__mysticos/zalo/founder-step-up", {
        method: "POST",
        headers: {
          Origin: origin,
          "Sec-Fetch-Site": "same-origin",
          "Content-Type": "application/json",
          Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken,
        },
        body: JSON.stringify({ secret: "founder secret" }),
      });
    for (let index = 0; index < 4; index += 1) {
      expect((await linkAttempt()).status).toBe(401);
    }
    expect((await linkAttempt()).status).toBe(200);

    // A successful link flow does not leave a stale lock; linked Founder login has its own bucket.
    const founderLogin = await fetch(base + "/__mysticos/zalo/founder-login", {
      method: "POST",
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken,
      },
    });
    expect(founderLogin.status).toBe(200);
    expect(
      founderLogin.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-mysticos_founder_session=")),
    ).toBe(true);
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
      const response = await fetch(
        base + "/__mysticos/zalo/callback?state=invalid&code=invalid",
        {
          redirect: "manual",
        },
      );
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

  it("expires an unpaired QR code and refuses phone OAuth start after the three-minute window", async () => {
    let timestamp = Date.now();
    const base = await start({}, () => timestamp);
    const created = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    expect(created.status).toBe(201);
    const payload = (await created.json()) as {
      pairingUrl: string;
      expiresAt: number;
    };
    const code = new URL(payload.pairingUrl).searchParams.get("code")!;
    const desktopCookie = created.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Pairing="))!
      .split(";")[0];

    timestamp = payload.expiresAt;
    const phoneStart = await fetch(
      base + "/__mysticos/zalo/pair/start?code=" + encodeURIComponent(code),
      { redirect: "manual" },
    );
    expect(phoneStart.status).toBe(400);

    const desktopPoll = await fetch(base + "/__mysticos/zalo/pairing/status", {
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie: desktopCookie,
      },
    });
    expect(desktopPoll.status).toBe(200);
    expect(await desktopPoll.json()).toEqual({ status: "expired" });
    expect(
      desktopPoll.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-MysticOS-Zalo-Session=")),
    ).toBe(false);
  });

  it("allows only one of two concurrent desktop polls to consume a completed QR pairing", async () => {
    const base = await start();
    const created = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    const payload = (await created.json()) as { pairingUrl: string };
    const code = new URL(payload.pairingUrl).searchParams.get("code")!;
    const desktopCookie = created.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Pairing="))!
      .split(";")[0];
    const phoneStart = await fetch(
      base + "/__mysticos/zalo/pair/start?code=" + encodeURIComponent(code),
      { redirect: "manual" },
    );
    const oauthCookie = phoneStart.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-OAuth="))!
      .split(";")[0];
    const state = new URL(phoneStart.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=phone-code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(callback.status).toBe(302);

    const poll = () =>
      fetch(base + "/__mysticos/zalo/pairing/status", {
        headers: {
          Origin: origin,
          "Sec-Fetch-Site": "same-origin",
          Cookie: desktopCookie,
        },
      });
    const responses = await Promise.all([poll(), poll()]);
    const bodies = await Promise.all(
      responses.map(
        (response) =>
          response.json() as Promise<{ status?: string; error?: string }>,
      ),
    );
    expect(bodies.filter((body) => body.status === "complete")).toHaveLength(1);
    expect(
      bodies.filter(
        (body) =>
          body.error === "Zalo QR pairing was already consumed" ||
          body.status === "expired",
      ),
    ).toHaveLength(1);
    expect(
      responses.filter((response) =>
        response.headers
          .getSetCookie()
          .some((value) => value.startsWith("__Host-MysticOS-Zalo-Session=")),
      ),
    ).toHaveLength(1);
  });

  it("does not allow a second Zalo account callback to overwrite the first account paired to one QR", async () => {
    const firstProfile: ZaloUserProfile = {
      id: "zalo-account-first",
      name: "First account",
      pictureUrl: null,
      isSensitive: false,
    };
    const secondProfile: ZaloUserProfile = {
      id: "zalo-account-second",
      name: "Second account",
      pictureUrl: null,
      isSensitive: false,
    };
    const base = await start({
      exchangeAuthorizationCode: async (code) =>
        code === "first-code" ? firstProfile : secondProfile,
    });
    const created = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    const payload = (await created.json()) as { pairingUrl: string };
    const code = new URL(payload.pairingUrl).searchParams.get("code")!;
    const desktopCookie = created.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Pairing="))!
      .split(";")[0];

    const beginPhoneOAuth = async () => {
      const response = await fetch(
        base + "/__mysticos/zalo/pair/start?code=" + encodeURIComponent(code),
        { redirect: "manual" },
      );
      const cookie = response.headers
        .getSetCookie()
        .find((value) => value.startsWith("__Host-MysticOS-Zalo-OAuth="))!
        .split(";")[0];
      const state = new URL(response.headers.get("location")!).searchParams.get(
        "state",
      )!;
      return { cookie, state };
    };
    const first = await beginPhoneOAuth();
    const second = await beginPhoneOAuth();
    const callback = (auth: typeof first, providerCode: string) =>
      fetch(
        base +
          "/__mysticos/zalo/callback?code=" +
          providerCode +
          "&state=" +
          encodeURIComponent(auth.state),
        { redirect: "manual", headers: { Cookie: auth.cookie } },
      );

    expect((await callback(first, "first-code")).status).toBe(302);
    const rejectedSecondAccount = await callback(second, "second-code");
    expect(rejectedSecondAccount.status).toBe(410);

    const desktopPoll = await fetch(base + "/__mysticos/zalo/pairing/status", {
      headers: {
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        Cookie: desktopCookie,
      },
    });
    expect(await desktopPoll.json()).toMatchObject({
      status: "complete",
      user: { id: firstProfile.id, name: firstProfile.name },
    });
  });

  it("rejects cross-origin QR creation and polling without issuing pairing or Zalo cookies", async () => {
    const base = await start();
    const rejectedCreate = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: {
        Origin: "https://attacker.example",
        "Sec-Fetch-Site": "cross-site",
      },
    });
    expect(rejectedCreate.status).toBe(403);
    expect(rejectedCreate.headers.getSetCookie()).toHaveLength(0);

    const legitimateCreate = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    expect(legitimateCreate.status).toBe(201);
    const desktopCookie = legitimateCreate.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-Pairing="))!
      .split(";")[0];

    const rejectedPoll = await fetch(base + "/__mysticos/zalo/pairing/status", {
      headers: {
        Origin: "https://attacker.example",
        "Sec-Fetch-Site": "cross-site",
        Cookie: desktopCookie,
      },
    });
    expect(rejectedPoll.status).toBe(403);
    expect(rejectedPoll.headers.getSetCookie()).toHaveLength(0);
    expect(await rejectedPoll.json()).toEqual({
      error: "Same-origin QR pairing poll required",
    });
  });

  it("keeps pairing redirects and desktop responses non-cacheable and free of OAuth or Founder secrets", async () => {
    const base = await start();
    const created = await fetch(base + "/__mysticos/zalo/pairing", {
      method: "POST",
      headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
    });
    const createBody = await created.text();
    expect(created.headers.get("cache-control")).toContain("no-store");
    expect(created.headers.get("referrer-policy")).toBe("no-referrer");
    expect(createBody).not.toContain("access_token");
    expect(createBody).not.toContain("FOUNDER-001");

    const code = new URL(
      (JSON.parse(createBody) as { pairingUrl: string }).pairingUrl,
    ).searchParams.get("code")!;
    const phoneStart = await fetch(
      base + "/__mysticos/zalo/pair/start?code=" + encodeURIComponent(code),
      { redirect: "manual" },
    );
    expect(phoneStart.headers.get("cache-control")).toContain("no-store");
    expect(phoneStart.headers.get("referrer-policy")).toBe("no-referrer");
    expect(phoneStart.headers.get("location")).not.toContain(code);

    const oauthCookie = phoneStart.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-MysticOS-Zalo-OAuth="))!
      .split(";")[0];
    const state = new URL(phoneStart.headers.get("location")!).searchParams.get(
      "state",
    )!;
    const callback = await fetch(
      base +
        "/__mysticos/zalo/callback?code=provider-code&state=" +
        encodeURIComponent(state),
      { redirect: "manual", headers: { Cookie: oauthCookie } },
    );
    expect(callback.status).toBe(302);
    expect(callback.headers.get("location")).toBe(
      origin + "/?zalo_pair=complete",
    );
    expect(callback.headers.get("location")).not.toContain("provider-code");
    expect(
      callback.headers
        .getSetCookie()
        .some((value) => value.startsWith("__Host-MysticOS-Zalo-Session=")),
    ).toBe(false);
  });
});
