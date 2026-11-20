import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { createFounderAuthenticationHttpServer, FOUNDER_AUTH_SESSION_PATH, FOUNDER_AUTH_ZALO_LOGIN_PATH } from "../founder-auth-server/FounderAuthenticationHttpHandler.js";
import type { FounderAuthenticationHttpHandlerOptions } from "../founder-auth-server/FounderAuthenticationHttpHandler.js";
import { FounderCredentialAuthenticator } from "../founder-auth-server/FounderCredentialAuthenticator.js";
import type { FounderCredentialRecord } from "../founder-auth-server/FileFounderCredentialStore.js";
import { FounderStepUpProofIssuer } from "../founder-auth-server/FounderStepUpProofIssuer.js";
import { FounderAuthenticationRateLimiter } from "../founder-auth-server/FounderAuthenticationRateLimiter.js";
import { hashFounderSecret } from "../founder-auth-server/FounderSecretVerifier.js";
import { SqliteFounderIdentityRegistry } from "../founder-auth-server/SqliteFounderIdentityRegistry.js";
import { SqliteFounderStepUpServiceNonceStore } from "../founder-auth-server/SqliteFounderStepUpServiceNonceStore.js";
import {
  FOUNDER_STEP_UP_SERVICE_PATH,
  FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER,
  FOUNDER_STEP_UP_SERVICE_NONCE_HEADER,
  FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER,
  signFounderStepUpServiceRequest,
} from "../auth-contracts/FounderStepUpServiceRequest.js";
import { FounderStepUpProofAdapter } from "./FounderStepUpProofAdapter.js";
import { createZaloAuthenticationHttpHandler, ZALO_AUTH_FOUNDER_STEP_UP_PATH } from "./ZaloAuthenticationHttpHandler.js";
import { SqliteZaloAuthenticationStore } from "./ZaloAuthenticationStore.js";
import type { ZaloOAuthService, ZaloUserProfile } from "./ZaloOAuthService.js";

const ORIGIN = "https://mysticos.example.test";
const SECRET = "correct horse battery staple";
const FOUNDER_ID = "FOUNDER-INTEGRATION-001";
const SERVICE_KEY = randomBytes(32);
const SIGNING_KEY = randomBytes(32);
const PROFILE: ZaloUserProfile = {
  id: "zalo-test-user",
  name: "Integration Test User",
  pictureUrl: null,
  isSensitive: false,
};

async function listen(server: ReturnType<typeof createFounderAuthenticationHttpServer> | ReturnType<typeof createZaloAuthenticationHttpHandler>): Promise<string> {
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address() as AddressInfo;
  return `http://127.0.0.1:${address.port}`;
}

describe("Founder ↔ Zalo step-up HTTP integration", () => {
  const servers: Array<ReturnType<typeof createFounderAuthenticationHttpServer> | ReturnType<typeof createZaloAuthenticationHttpHandler>> = [];
  const registries: SqliteFounderIdentityRegistry[] = [];
  const stores: SqliteZaloAuthenticationStore[] = [];
  const serviceNonceStores: SqliteFounderStepUpServiceNonceStore[] = [];
  const directories: string[] = [];

  afterEach(async () => {
    await Promise.all(servers.splice(0).map(server =>
      new Promise<void>(resolve => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
    ));
    stores.splice(0).forEach(store => store.close());
    serviceNonceStores.splice(0).forEach(store => store.close());
    registries.splice(0).forEach(registry => registry.close());
    directories.splice(0).forEach(directory => rmSync(directory, { recursive: true, force: true }));
  });

  async function createPair() {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-zalo-step-up-"));
    directories.push(directory);
    const registry = new SqliteFounderIdentityRegistry(join(directory, "identity-registry.sqlite"));
    registries.push(registry);
    registry.provisionFounder({
      identityId: FOUNDER_ID,
      operatorId: "integration-test-operator",
      reason: "Automated integration test identity",
      confirmation: `PROVISION FOUNDER ${FOUNDER_ID}`,
      now: Date.now(),
    });

    const verifier = await hashFounderSecret(SECRET);
    const credential: FounderCredentialRecord = {
      schemaVersion: 1,
      founderId: FOUNDER_ID,
      verifier,
      deviceFingerprint: "integration-test-device",
      createdAt: Date.now(),
    };
    const credentials = { load: async () => credential };
    const authenticator = new FounderCredentialAuthenticator({
      store: credentials,
      rateLimiter: new FounderAuthenticationRateLimiter(),
    });
    const issuer = new FounderStepUpProofIssuer({
      authenticator,
      credentials,
      identities: registry,
      signingKey: SIGNING_KEY,
    });
    let issuanceCount = 0;
    const stepUpIssuer = {
      issueForZaloAccountLink: async (secret: string, source: string, digest: string) => {
        issuanceCount += 1;
        return issuer.issueForZaloAccountLink(secret, source, digest);
      },
    };
    const serviceNoncePath = join(directory, "founder-service-nonces.sqlite");
    let serviceNonces = new SqliteFounderStepUpServiceNonceStore(serviceNoncePath);
    serviceNonceStores.push(serviceNonces);
    const createFounderServer = () => createFounderAuthenticationHttpServer({
      sessions: {
        login: async () => null,
        loginWithLinkedIdentity: async (founderId: string) => founderId === FOUNDER_ID ? "e".repeat(64) : null,
        resolve: async (token: string) => token === "e".repeat(64) ? {
          founderId: FOUNDER_ID,
          sessionId: "integration-founder-session",
          authenticatedAt: Date.now(),
          lastActiveAt: Date.now(),
        } : null,
        revoke: () => false,
      },
      allowedOrigins: new Set([ORIGIN]),
      trustedProxyAddresses: new Set(["127.0.0.1"]),
      stepUpIssuer,
      stepUpServiceKey: SERVICE_KEY,
      stepUpNonces: serviceNonces,
    } satisfies FounderAuthenticationHttpHandlerOptions);
    let founderServer = createFounderServer();
    servers.push(founderServer);
    let founderBase = await listen(founderServer);

    const zaloStore = new SqliteZaloAuthenticationStore(
      join(directory, "zalo-auth.sqlite"),
      randomBytes(32),
    );
    stores.push(zaloStore);
    const adapter = new FounderStepUpProofAdapter({
      signingKey: SIGNING_KEY,
      nonces: zaloStore,
      identities: registry,
    });
    let lastServiceRequest: { body: string; headers: Record<string, string> } | null = null;
    let lastProof: string | null = null;

    const oauth = {
      buildAuthorizationUrl: () => "https://oauth.zaloapp.com/test",
      exchangeAuthorizationCode: async () => PROFILE,
    } as unknown as ZaloOAuthService;
    const zaloServer = createZaloAuthenticationHttpHandler({
      oauth,
      allowedOrigins: new Set([ORIGIN]),
      trustedProxyAddresses: new Set(["127.0.0.1"]),
      callbackOrigin: ORIGIN,
      store: zaloStore,
      stepUp: {
        adapter,
        requestProof: async (secret, zaloSessionDigest) => {
          const body = JSON.stringify({ secret, zaloSessionDigest });
          const timestamp = Date.now();
          const nonce = randomBytes(32).toString("hex");
          const signature = signFounderStepUpServiceRequest(
            SERVICE_KEY,
            "POST",
            FOUNDER_STEP_UP_SERVICE_PATH,
            timestamp,
            nonce,
            body,
          );
          const headers = {
            "Content-Type": "application/json",
            [FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER]: String(timestamp),
            [FOUNDER_STEP_UP_SERVICE_NONCE_HEADER]: nonce,
            [FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER]: signature,
          };
          lastServiceRequest = { body, headers };
          const response = await fetch(founderBase + FOUNDER_STEP_UP_SERVICE_PATH, {
            method: "POST",
            headers,
            body,
            signal: AbortSignal.timeout(5_000),
          });
          if (!response.ok) return null;
          const payload = await response.json() as { proof?: unknown };
          if (typeof payload.proof !== "string") return null;
          lastProof = payload.proof;
          return payload.proof;
        },
        requestFounderSession: async (zaloUserId, founderIdentityId) => {
          const body = JSON.stringify({ founderIdentityId, zaloUserId });
          const timestamp = Date.now();
          const nonce = randomBytes(32).toString("hex");
          const signature = signFounderStepUpServiceRequest(
            SERVICE_KEY, "POST", FOUNDER_AUTH_ZALO_LOGIN_PATH, timestamp, nonce, body,
          );
          const response = await fetch(founderBase + FOUNDER_AUTH_ZALO_LOGIN_PATH, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              [FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER]: String(timestamp),
              [FOUNDER_STEP_UP_SERVICE_NONCE_HEADER]: nonce,
              [FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER]: signature,
            },
            body,
          });
          if (!response.ok) return null;
          const payload = await response.json() as { sessionToken?: unknown };
          return typeof payload.sessionToken === "string" ? payload.sessionToken : null;
        },
      },
    });
    servers.push(zaloServer);
    const zaloBase = await listen(zaloServer);

    const sessionToken = randomBytes(32).toString("base64url");
    const sessionDigest = createHash("sha256").update(sessionToken).digest("hex");
    zaloStore.createSession(sessionDigest, PROFILE, Date.now() + 60_000);

    return {
      registry,
      zaloStore,
      zaloBase,
      founderBase,
      sessionToken,
      sessionDigest,
      adapter,
      getIssuanceCount: () => issuanceCount,
      getLastServiceRequest: () => lastServiceRequest,
      getLastProof: () => lastProof,
      restartFounder: async () => {
        await new Promise<void>(resolve => {
          founderServer.close(() => resolve());
          founderServer.closeAllConnections();
        });
        const oldIndex = servers.indexOf(founderServer);
        if (oldIndex >= 0) servers.splice(oldIndex, 1);
        serviceNonces.close();
        const nonceIndex = serviceNonceStores.indexOf(serviceNonces);
        if (nonceIndex >= 0) serviceNonceStores.splice(nonceIndex, 1);
        serviceNonces = new SqliteFounderStepUpServiceNonceStore(serviceNoncePath);
        serviceNonceStores.push(serviceNonces);
        founderServer = createFounderServer();
        servers.push(founderServer);
        founderBase = await listen(founderServer);
        return founderBase;
      },
    };
  }

  it("completes the real signed service exchange, consumes proof nonce once, rejects service replay, and fails after Founder revocation", async () => {
    const pair = await createPair();
    const unlinkedLogin = await fetch(pair.zaloBase + "/__mysticos/zalo/founder-login", {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: "__Host-MysticOS-Zalo-Session=" + pair.sessionToken,
      },
    });
    expect(unlinkedLogin.status).toBe(409);
    expect(unlinkedLogin.headers.getSetCookie().some(value =>
      value.startsWith("__Host-mysticos_founder_session="),
    )).toBe(false);

    const response = await fetch(pair.zaloBase + ZALO_AUTH_FOUNDER_STEP_UP_PATH, {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        Cookie: "__Host-MysticOS-Zalo-Session=" + pair.sessionToken,
      },
      body: JSON.stringify({ secret: SECRET }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ linked: true, alreadyLinked: false });
    expect(pair.getIssuanceCount()).toBe(1);

    const founderLogin = await fetch(pair.zaloBase + "/__mysticos/zalo/founder-login", {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: "__Host-MysticOS-Zalo-Session=" + pair.sessionToken,
      },
    });
    expect(founderLogin.status).toBe(200);
    expect(await founderLogin.json()).toEqual({ authenticated: true, founderLinked: true });
    const founderCookie = founderLogin.headers.getSetCookie().find(value =>
      value.startsWith("__Host-mysticos_founder_session="),
    );
    expect(founderCookie).toContain("e".repeat(64));
    expect(founderCookie).toContain("HttpOnly");
    expect(founderCookie).toContain("SameSite=Strict");
    const founderSessionCheck = await fetch(pair.founderBase + FOUNDER_AUTH_SESSION_PATH, {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        Cookie: founderCookie!.split(";")[0],
      },
    });
    expect(founderSessionCheck.status).toBe(200);
    expect(await founderSessionCheck.json()).toMatchObject({
      authenticated: true,
      founderId: FOUNDER_ID,
    });

    const proof = pair.getLastProof();
    expect(proof).toBeTruthy();
    await expect(pair.adapter.verify(proof!, pair.sessionDigest)).resolves.toBeNull();

    const serviceRequest = pair.getLastServiceRequest();
    expect(serviceRequest).not.toBeNull();
    const restartedFounderBase = await pair.restartFounder();
    const replay = await fetch(restartedFounderBase + FOUNDER_STEP_UP_SERVICE_PATH, {
      method: "POST",
      headers: serviceRequest!.headers,
      body: serviceRequest!.body,
    });
    expect(replay.status).toBe(401);
    expect(pair.getIssuanceCount()).toBe(1);

    pair.registry.revokeFounder({
      identityId: FOUNDER_ID,
      operatorId: "integration-test-operator",
      reason: "Automated integration test revocation",
      now: Date.now() + 1,
    });
    const afterRevocation = await fetch(pair.zaloBase + ZALO_AUTH_FOUNDER_STEP_UP_PATH, {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        Cookie: "__Host-MysticOS-Zalo-Session=" + pair.sessionToken,
      },
      body: JSON.stringify({ secret: SECRET }),
    });
    expect(afterRevocation.status).toBe(401);
    expect(await afterRevocation.json()).not.toHaveProperty("stepUpVerified", true);
    expect(pair.getIssuanceCount()).toBe(2);
  });

  it("rejects an incorrect Founder secret across the actual two-server exchange", async () => {
    const pair = await createPair();
    const response = await fetch(pair.zaloBase + ZALO_AUTH_FOUNDER_STEP_UP_PATH, {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        Cookie: "__Host-MysticOS-Zalo-Session=" + pair.sessionToken,
      },
      body: JSON.stringify({ secret: "incorrect horse battery staple" }),
    });
    expect(response.status).toBe(401);
    expect(await response.json()).not.toHaveProperty("stepUpVerified", true);
    expect(pair.getIssuanceCount()).toBe(1);
  });
});
