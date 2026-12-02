import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import { afterEach, describe, expect, it } from "vitest";

const START_SCRIPT = "tools/founder-auth-server/start.ts";
const children: ChildProcessWithoutNullStreams[] = [];
const temporaryDirectories: string[] = [];

async function reserveLoopbackPort(): Promise<number> {
  const reservation = createServer();
  await new Promise<void>((resolve, reject) => {
    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", resolve);
  });
  const address = reservation.address();
  if (!address || typeof address === "string")
    throw new Error("Unable to reserve test port");
  await new Promise<void>((resolve, reject) =>
    reservation.close((error) => (error ? reject(error) : resolve())),
  );
  return address.port;
}

async function requestHealth(port: number, path: string) {
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: "GET",
    signal: AbortSignal.timeout(2_000),
  });
  return {
    status: response.status,
    body: await response.text(),
    contentType: response.headers.get("content-type"),
  };
}

async function startFounderAuth(directory: string, provisioned: boolean) {
  const port = await reserveLoopbackPort();
  const credentialPath = join(directory, "synthetic-founder-credential.json");
  if (provisioned)
    await writeFile(
      credentialPath,
      "synthetic-only-not-a-real-credential",
      { flag: "wx", mode: 0o600 },
    );
  const child = spawn(
    process.execPath,
    ["node_modules/tsx/dist/cli.mjs", START_SCRIPT],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        MYSTICOS_FOUNDER_AUTH_PORT: String(port),
        MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS: "https://mysticos.test",
        MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES: "127.0.0.1",
        MYSTICOS_FOUNDER_CREDENTIAL_FILE: credentialPath,
        MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH: join(
          directory,
          "identity-registry.sqlite",
        ),
        MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH: join(directory, "sessions.sqlite"),
        MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY: "",
        MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY: "",
        MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH: "",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  children.push(child);
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk: string) => {
    stderr += chunk;
  });

  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null)
      throw new Error(
        `Founder Auth exited before opening its test listener: ${stderr}`,
      );
    try {
      const live = await requestHealth(port, "/_ops/live");
      return { port, child, live, stderr: () => stderr, credentialPath };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Founder Auth did not open its test listener: ${stderr}`);
}

afterEach(async () => {
  for (const child of children.splice(0)) {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGTERM");
      await Promise.race([
        once(child, "exit").then(() => undefined),
        new Promise((resolve) => setTimeout(resolve, 3_000)),
      ]);
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
  }
  for (const directory of temporaryDirectories.splice(0)) {
    await rm(directory, { recursive: true, force: true });
  }
});

describe("Founder Auth local health integration", () => {
  it("reports ready after stores initialize and a credential file exists, without reading its contents", async () => {
    const directory = await mkdtemp(
      join(tmpdir(), "mysticos-founder-health-ready-"),
    );
    temporaryDirectories.push(directory);
    const service = await startFounderAuth(directory, true);

    expect(service.live).toEqual({
      status: 200,
      body: '{"status":"live"}',
      contentType: "application/json; charset=utf-8",
    });
    const ready = await requestHealth(service.port, "/_ops/ready");
    expect(ready).toEqual({
      status: 200,
      body: '{"status":"ready"}',
      contentType: "application/json; charset=utf-8",
    });
    expect(ready.body).not.toContain(service.credentialPath);
  }, 15_000);

  it("keeps readiness false when the credential file is absent", async () => {
    const directory = await mkdtemp(
      join(tmpdir(), "mysticos-founder-health-unprovisioned-"),
    );
    temporaryDirectories.push(directory);
    const service = await startFounderAuth(directory, false);

    expect(service.live.status).toBe(200);
    const ready = await requestHealth(service.port, "/_ops/ready");
    expect(ready.status).toBe(503);
    expect(ready.body).toBe('{"status":"not_ready"}');
    expect(ready.body).not.toContain(service.credentialPath);
  }, 15_000);
});
