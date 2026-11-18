import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteFounderIdentityRegistry } from "../founder-auth-server/SqliteFounderIdentityRegistry.js";
import {
  FOUNDER_STEP_UP_SERVICE_PATH,
  FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER,
  FOUNDER_STEP_UP_SERVICE_NONCE_HEADER,
  FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER,
  signFounderStepUpServiceRequest,
} from "../auth-contracts/FounderStepUpServiceRequest.js";
import { ZALO_AUTH_FOUNDER_STEP_UP_PATH } from "./ZaloAuthenticationHttpHandler.js";

const ORIGIN = "https://mysticos.process-test.example";
const SECRET = "process integration test Founder secret";
const FOUNDER_ID = "FOUNDER-PROCESS-INTEGRATION-001";
const WORKER_PATH = fileURLToPath(new URL("./FounderZaloStepUp.process-worker.ts", import.meta.url));

interface WorkerHandle {
  readonly child: ChildProcess;
  readonly baseUrl: string;
  readonly stderr: () => string;
}

const workers: WorkerHandle[] = [];
const spawnedChildren: ChildProcess[] = [];
const directories: string[] = [];

function startWorker(
  mode: "founder" | "zalo",
  environment: NodeJS.ProcessEnv,
): Promise<WorkerHandle> {
  return new Promise((resolve, reject) => {
    const inheritedEnvironment = Object.fromEntries(
      Object.entries(process.env).filter(([key, value]) =>
        value !== undefined &&
        ["path", "systemroot", "windir", "temp", "tmp"].includes(key.toLowerCase()),
      ),
    );
    const child = spawn(process.execPath, ["--import", "tsx", WORKER_PATH, mode], {
      cwd: process.cwd(),
      env: { ...inheritedEnvironment, ...environment },
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });
    spawnedChildren.push(child);
    let stdoutBuffer = "";
    let stderrText = "";
    let settled = false;
    child.stdout!.setEncoding("utf8");
    child.stderr!.setEncoding("utf8");
    child.stdout!.on("data", (chunk: string) => {
      stdoutBuffer += chunk;
      for (;;) {
        const newline = stdoutBuffer.indexOf("\n");
        if (newline < 0) break;
        const line = stdoutBuffer.slice(0, newline).trim();
        stdoutBuffer = stdoutBuffer.slice(newline + 1);
        if (!line) continue;
        try {
          const message = JSON.parse(line) as { type?: string; port?: number };
          if (!settled && message.type === "ready" &&
              Number.isInteger(message.port) && (message.port ?? 0) > 0) {
            settled = true;
            const worker: WorkerHandle = {
              child,
              baseUrl: `http://127.0.0.1:${message.port}`,
              stderr: () => stderrText,
            };
            workers.push(worker);
            resolve(worker);
          }
        } catch {
          // Ignore non-protocol stdout until the worker emits its ready record.
        }
      }
    });
    child.stderr!.on("data", (chunk: string) => { stderrText += chunk; });
    child.once("error", error => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    });
    child.once("exit", (code, signal) => {
      if (!settled) {
        settled = true;
        reject(new Error(
          `The ${mode} worker exited before ready (code=${code}, signal=${signal}): ${stderrText}`,
        ));
      }
    });
  });
}

async function stopWorker(worker: WorkerHandle): Promise<void> {
  if (worker.child.exitCode !== null || worker.child.signalCode !== null) return;
  const exited = once(worker.child, "exit");
  worker.child.stdin?.write("shutdown\n");
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      exited,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error(
          `Worker did not stop cleanly: ${worker.stderr()}`,
        )), 5_000);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

describe("Founder ↔ Zalo step-up across separate Node.js processes", () => {
  afterEach(async () => {
    await Promise.all(workers.splice(0).map(worker =>
      stopWorker(worker).catch(() => {
        if (worker.child.exitCode === null && worker.child.signalCode === null) {
          worker.child.kill();
        }
      }),
    ));
    spawnedChildren.splice(0).forEach(child => {
      if (child.exitCode === null && child.signalCode === null) child.kill();
    });
    directories.splice(0).forEach(directory =>
      rmSync(directory, { recursive: true, force: true }),
    );
  });

  it("completes Zalo step-up and preserves Founder service nonce rejection across an OS-process restart", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-step-up-process-"));
    directories.push(directory);
    const registryPath = join(directory, "identity-registry.sqlite");
    const serviceNoncePath = join(directory, "founder-service-nonces.sqlite");
    const zaloStorePath = join(directory, "zalo-auth.sqlite");
    const registry = new SqliteFounderIdentityRegistry(registryPath);
    registry.provisionFounder({
      identityId: FOUNDER_ID,
      operatorId: "process-integration-test",
      reason: "Automated separate-process integration test",
      confirmation: `PROVISION FOUNDER ${FOUNDER_ID}`,
      now: Date.now(),
    });
    registry.close();

    const serviceKey = randomBytes(32);
    const signingKey = randomBytes(32);
    const sessionToken = randomBytes(32).toString("base64url");
    const commonEnvironment: NodeJS.ProcessEnv = {
      MYSTICOS_TEST_REGISTRY_PATH: registryPath,
      MYSTICOS_TEST_SERVICE_NONCE_PATH: serviceNoncePath,
      MYSTICOS_TEST_ORIGIN: ORIGIN,
      MYSTICOS_TEST_FOUNDER_SECRET: SECRET,
      MYSTICOS_TEST_FOUNDER_ID: FOUNDER_ID,
      MYSTICOS_TEST_SERVICE_KEY: serviceKey.toString("base64url"),
      MYSTICOS_TEST_SIGNING_KEY: signingKey.toString("base64url"),
    };

    let founder = await startWorker("founder", commonEnvironment);
    const zalo = await startWorker("zalo", {
      ...commonEnvironment,
      MYSTICOS_TEST_FOUNDER_URL: founder.baseUrl,
      MYSTICOS_TEST_ZALO_SESSION_TOKEN: sessionToken,
      MYSTICOS_TEST_ZALO_STORE_PATH: zaloStorePath,
    });

    expect(founder.child.pid).not.toBe(zalo.child.pid);

    const stepUp = await fetch(zalo.baseUrl + ZALO_AUTH_FOUNDER_STEP_UP_PATH, {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        Cookie: "__Host-MysticOS-Zalo-Session=" + sessionToken,
      },
      body: JSON.stringify({ secret: SECRET }),
      signal: AbortSignal.timeout(10_000),
    });
    expect(stepUp.status).toBe(200);
    expect(await stepUp.json()).toEqual({ stepUpVerified: true });

    const requestBody = JSON.stringify({
      secret: SECRET,
      zaloSessionDigest: createHash("sha256")
        .update(sessionToken).digest("hex"),
    });
    const timestamp = Date.now();
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderStepUpServiceRequest(
      serviceKey,
      "POST",
      FOUNDER_STEP_UP_SERVICE_PATH,
      timestamp,
      nonce,
      requestBody,
    );
    const replayableRequest = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER]: String(timestamp),
        [FOUNDER_STEP_UP_SERVICE_NONCE_HEADER]: nonce,
        [FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER]: signature,
      },
      body: requestBody,
    };

    const firstUse = await fetch(founder.baseUrl + FOUNDER_STEP_UP_SERVICE_PATH, {
      ...replayableRequest,
      signal: AbortSignal.timeout(10_000),
    });
    expect(firstUse.status).toBe(200);
    expect(await firstUse.json()).toHaveProperty("proof");

    await stopWorker(founder);
    const oldFounder = founder;
    const oldIndex = workers.indexOf(oldFounder);
    if (oldIndex >= 0) workers.splice(oldIndex, 1);
    founder = await startWorker("founder", commonEnvironment);

    const replay = await fetch(founder.baseUrl + FOUNDER_STEP_UP_SERVICE_PATH, {
      ...replayableRequest,
      signal: AbortSignal.timeout(10_000),
    });
    expect(replay.status).toBe(401);
    expect(await replay.json()).toMatchObject({ error: "Service request replay rejected" });
    expect(zalo.child.exitCode).toBeNull();
    expect(founder.child.exitCode).toBeNull();
  }, 30_000);
});
