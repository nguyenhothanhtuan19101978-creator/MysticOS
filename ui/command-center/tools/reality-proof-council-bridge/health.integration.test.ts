import { generateKeyPairSync } from "node:crypto";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { afterEach, describe, expect, it } from "vitest";

const START_SCRIPT = "tools/reality-proof-council-bridge/start.ts";
const SYNTHETIC_TOKEN = "synthetic-reality-council-bridge-health-token-0001";
const children: ChildProcessWithoutNullStreams[] = [];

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

async function request(port: number, path: string, init?: RequestInit) {
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    ...init,
    signal: AbortSignal.timeout(2_000),
  });
  return {
    status: response.status,
    body: await response.text(),
    contentType: response.headers.get("content-type"),
  };
}

async function waitForHealth(port: number, child: ChildProcessWithoutNullStreams, stderr: () => string) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Council Bridge exited before readiness: ${stderr()}`);
    try { return await request(port, "/_ops/live"); }
    catch { await new Promise(resolve => setTimeout(resolve, 100)); }
  }
  throw new Error(`Council Bridge did not open its test listener: ${stderr()}`);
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
});

describe("Reality Proof Council Bridge local health integration", () => {
  it("serves fixed loopback health responses after synthetic config and verifier initialize", async () => {
    const port = await reserveLoopbackPort();
    const { publicKey } = generateKeyPairSync("ed25519");
    const publicKeyPem = publicKey.export({ type: "spki", format: "pem" }).toString();

    const child = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", START_SCRIPT], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        MYSTICOS_REALITY_TARGET_URL: "http://127.0.0.1:9/",
        MYSTICOS_REALITY_EXPECTED_FINGERPRINT: "a".repeat(64),
        MYSTICOS_REALITY_PUBLIC_KEY_PEM: publicKeyPem,
        MYSTICOS_REALITY_ACCESS_TOKEN: SYNTHETIC_TOKEN,
        MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS: "http://127.0.0.1",
        MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT: String(port),
        MYSTICOS_REALITY_COUNCIL_BRIDGE_HOST: "127.0.0.1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    children.push(child);

    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => { stderr += chunk; });

    const live = await waitForHealth(port, child, () => stderr);
    expect(live).toEqual({
      status: 200,
      body: '{"status":"live"}',
      contentType: "application/json; charset=utf-8",
    });

    const ready = await request(port, "/_ops/ready");
    expect(ready).toEqual({
      status: 200,
      body: '{"status":"ready"}',
      contentType: "application/json; charset=utf-8",
    });
    expect(ready.body).not.toContain(SYNTHETIC_TOKEN);
    expect(ready.body).not.toContain(publicKeyPem);

    const protectedRoute = await request(port, "/__mysticos/council/reality-proof-verification", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    expect(protectedRoute.status).toBe(403);

    const queryVariant = await request(port, "/_ops/ready?unexpected=1");
    expect(queryVariant.status).toBe(404);
  }, 15_000);
});
