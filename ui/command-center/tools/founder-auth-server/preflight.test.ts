import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FileFounderCredentialStore } from "./FileFounderCredentialStore.js";
import { hashFounderSecret } from "./FounderSecretVerifier.js";
import { SqliteFounderIdentityRegistry } from "./SqliteFounderIdentityRegistry.js";
import { SqliteFounderStepUpServiceNonceStore } from "./SqliteFounderStepUpServiceNonceStore.js";
import { SqliteFounderAuthenticationSessionStore } from "./SqliteFounderAuthenticationSessionStore.js";
import { runFounderAuthPreflight } from "./preflight.js";

describe("Founder Auth read-only preflight", () => {
  const directories: string[] = [];

  afterEach(() => {
    directories.splice(0).forEach(path => rmSync(path, { recursive: true, force: true }));
  });

  async function createFixture(withStepUp = false, createNonceDatabase = true) {
    const root = mkdtempSync(join(tmpdir(), "mysticos-founder-preflight-"));
    directories.push(root);
    const credentialDirectory = join(root, "credential");
    const registryDirectory = join(root, "registry");
    const nonceDirectory = join(root, "nonce");
    const sessionDirectory = join(root, "sessions");
    mkdirSync(credentialDirectory, { mode: 0o700 });
    mkdirSync(registryDirectory, { mode: 0o700 });
    mkdirSync(nonceDirectory, { mode: 0o700 });
    mkdirSync(sessionDirectory, { mode: 0o700 });

    const founderId = "FOUNDER-PREFLIGHT-001";
    const credentialPath = join(credentialDirectory, "founder.json");
    const credentialStore = new FileFounderCredentialStore({ filePath: credentialPath });
    await credentialStore.provision({
      schemaVersion: 1,
      founderId,
      verifier: await hashFounderSecret("preflight-test-secret-2026"),
      deviceFingerprint: "preflight-test-device",
      createdAt: Date.now(),
    });

    const registryPath = join(registryDirectory, "identity.sqlite");
    const registry = new SqliteFounderIdentityRegistry(registryPath);
    registry.provisionFounder({
      identityId: founderId,
      operatorId: "preflight-test-operator",
      reason: "Temporary fixture for read-only preflight test",
      confirmation: `PROVISION FOUNDER ${founderId}`,
    });
    registry.close();

    const env: NodeJS.ProcessEnv = {
      MYSTICOS_FOUNDER_CREDENTIAL_FILE: credentialPath,
      MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH: registryPath,
      MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS: "https://mysticos.example",
      MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES: "127.0.0.1",
      MYSTICOS_FOUNDER_AUTH_PORT: "5176",
      MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH: join(sessionDirectory, "sessions.sqlite"),
    };
    const sessionStore = new SqliteFounderAuthenticationSessionStore(
      env.MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH!,
    );
    sessionStore.close();

    if (withStepUp) {
      const noncePath = join(nonceDirectory, "service-nonces.sqlite");
      if (createNonceDatabase) {
        const nonceStore = new SqliteFounderStepUpServiceNonceStore(noncePath);
        nonceStore.close();
      }
      env.MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY = randomBytes(32).toString("base64url");
      env.MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY = randomBytes(32).toString("base64url");
      env.MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH = noncePath;
    }
    return { env, registryPath, noncePath: join(nonceDirectory, "service-nonces.sqlite") };
  }

  it("validates the provisioned credential and identity without enabling step-up", async () => {
    const { env } = await createFixture();
    const results = await runFounderAuthPreflight(env);
    expect(results.filter(result => result.status === "FAIL")).toEqual([]);
    expect(results.find(result => result.name === "Founder credential ↔ identity registry")?.status).toBe("PASS");
    expect(results.find(result => result.name === "Founder session schema")?.status).toBe("PASS");
    expect(results.find(result => result.name === "Founder service step-up")?.status).toBe("WARN");
  });

  it("validates a complete step-up key pair and persistent nonce database", async () => {
    const { env } = await createFixture(true);
    const results = await runFounderAuthPreflight(env);
    expect(results.filter(result => result.status === "FAIL")).toEqual([]);
    expect(results.find(result => result.name === "Founder step-up key separation")?.status).toBe("PASS");
    expect(results.find(result => result.name === "Founder service nonce schema")?.status).toBe("PASS");
  });

  it("allows first startup to create a missing nonce database without modifying it during preflight", async () => {
    const { env, noncePath } = await createFixture(true, false);
    expect(existsSync(noncePath)).toBe(false);

    const results = await runFounderAuthPreflight(env);

    expect(results.filter(result => result.status === "FAIL")).toEqual([]);
    expect(results.find(result => result.name === "Founder service nonce database path")?.status).toBe("WARN");
    expect(results.find(result => result.name === "Founder service nonce schema")?.status).toBe("WARN");
    expect(existsSync(noncePath)).toBe(false);
  });

  it("fails closed on identical step-up keys without disclosing their values", async () => {
    const { env } = await createFixture(true);
    const sameKey = randomBytes(32).toString("base64url");
    env.MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY = sameKey;
    env.MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY = sameKey;
    const results = await runFounderAuthPreflight(env);
    expect(results.find(result => result.name === "Founder step-up key separation")?.status).toBe("FAIL");
    expect(JSON.stringify(results)).not.toContain(sameKey);
  });
});
