import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import { afterEach, describe, expect, it } from "vitest";

const START_SCRIPT = "tools/zalo-auth-server/start.ts";
const children: ChildProcessWithoutNullStreams[] = [];
const temporaryDirectories: string[] = [];

async function reserveLoopbackPort(): Promise<number> {
  const reservation = createServer();
  await new Promise<void>((resolve, reject) => {
    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", resolve);
  });
  const address = reservation.address();
  if (!address || typeof address === "string") throw new Error("Unable to reserve test port");
  await new Promise<void>((resolve, reject) => reservation.close(error => error ? reject(error) : resolve()));
  return address.port;
}

async function request(port: number, path: string) {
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

async function startZaloAuth(directory: string) {
  const port = await reserveLoopbackPort();
  const databasePath = join(directory, "synthetic-zalo-auth.sqlite");
  const child = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", START_SCRIPT], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      MYSTICOS_ZALO_APP_ID: "1234567890",
      MYSTICOS_ZALO_APP_SECRET_KEY: "synthetic-zalo-app-secret-not-real",
      MYSTICOS_ZALO_REDIRECT_URI: "https://mysticos.test/__mysticos/zalo/callback",
      MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS: "https://mysticos.test",
      MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES: "127.0.0.1",
      MYSTICOS_ZALO_AUTH_PORT: String(port),
      MYSTICOS_ZALO_AUTH_DB_PATH: databasePath,
      MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY: "",
      MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY: "",
      MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  children.push(child);
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk: string) => { stderr += chunk; });

  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error(`Zalo Auth exited before opening its test listener: ${stderr}`);
    }
    try {
      const live = await request(port, "/_ops/live");
      return { port, child, live, stderr: () => stderr };
    } catch {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Zalo Auth did not open its test listener: ${stderr}`);
}

afterEach(async () => {
  for (const child of children.splice(0)) {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGTERM");
      await Promise.race([
        once(child, "exit").then(() => undefined),
        new Promise(resolve => setTimeout(resolve, 3_000)),
      ]);
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
  }
  for (const directory of temporaryDirectories.splice(0)) {
    await rm(directory, { recursive: true, force: true });
  }
});

describe("Zalo Auth local health integration", () => {
  it("reports local readiness after synthetic config, temporary SQLite store and OAuth handler initialize", async () => {
    const directory = await mkdtemp(join(tmpdir(), "mysticos-zalo-health-"));
    temporaryDirectories.push(directory);
    const service = await startZaloAuth(directory);

    expect(service.live).toEqual({
      status: 200,
      body: '{"status":"live"}',
      contentType: "application/json; charset=utf-8",
    });
    const ready = await request(service.port, "/_ops/ready");
    expect(ready).toEqual({
      status: 200,
      body: '{"status":"ready"}',
      contentType: "application/json; charset=utf-8",
    });
    expect(ready.body).not.toContain("synthetic");
    expect(ready.body).not.toContain(directory);
    const unknown = await request(service.port, "/_ops/health-not-registered");
    expect(unknown.status).toBe(404);
  }, 15_000);
});
