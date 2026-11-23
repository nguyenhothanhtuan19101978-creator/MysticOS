import { createServer } from "node:net";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { once } from "node:events";
import { describe, expect, it } from "vitest";

const START_SCRIPT = "tools/excel-encryption-server/start.mjs";
const SYNTHETIC_TOKEN = "synthetic-excel-encryption-health-token-0001";

async function reserveLoopbackPort(): Promise<number> {
  const reservation = createServer();
  await new Promise<void>((resolve, reject) => {
    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", () => resolve());
  });
  const address = reservation.address();
  if (!address || typeof address === "string") {
    await new Promise<void>((resolve) => reservation.close(() => resolve()));
    throw new Error("Unable to reserve a loopback test port");
  }
  await new Promise<void>((resolve, reject) => {
    reservation.close((error) => error ? reject(error) : resolve());
  });
  return address.port;
}

async function requestHealth(port: number, path: string) {
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: "GET",
    signal: AbortSignal.timeout(2_000),
  });
  return { status: response.status, body: await response.text(), contentType: response.headers.get("content-type") };
}

async function waitForHealth(
  port: number,
  child: ChildProcessWithoutNullStreams,
  readStderr: () => string,
) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error(`Excel Encryption exited before becoming ready: ${readStderr()}`);
    }
    try {
      return await requestHealth(port, "/_ops/live");
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Excel Encryption did not open its test listener: ${readStderr()}`);
}

describe("Excel Encryption local health integration", () => {
  it("serves fixed loopback health responses before proxy and bearer authentication", async () => {
    const port = await reserveLoopbackPort();
    const child = spawn(process.execPath, [START_SCRIPT], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        MYSTICOS_EXCEL_ENCRYPTION_PORT: String(port),
        MYSTICOS_EXCEL_ENCRYPTION_SERVICE_TOKEN: SYNTHETIC_TOKEN,
        MYSTICOS_EXCEL_ENCRYPTION_TRUSTED_PROXY_ADDRESSES: "127.0.0.1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => { stderr += chunk; });

    try {
      const live = await waitForHealth(port, child, () => stderr);
      expect(live).toEqual({
        status: 200,
        body: '{"status":"live"}',
        contentType: "application/json; charset=utf-8",
      });

      const ready = await requestHealth(port, "/_ops/ready");
      expect(ready.status).toBe(200);
      expect(ready.body).toBe('{"status":"ready"}');
      expect(ready.contentType).toBe("application/json; charset=utf-8");
      expect(ready.body).not.toContain(SYNTHETIC_TOKEN);

      const protectedRoute = await fetch(
        `http://127.0.0.1:${port}/__mysticos/excel-encryption/inspect`,
        { method: "GET", signal: AbortSignal.timeout(2_000) },
      );
      expect(protectedRoute.status).toBe(401);
    } finally {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill("SIGTERM");
        await Promise.race([
          once(child, "exit").then(() => undefined),
          new Promise((resolve) => setTimeout(resolve, 3_000)),
        ]);
      }
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
  }, 15_000);
});
