import { spawn, execFileSync, type ChildProcess } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { randomUUID } from "node:crypto";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { createServer } from "vite";

const HOST = "127.0.0.1";
const LEASE_MS = 1500;
const PROFILE_PREFIX = "mysticos-council-crash-profile-";
const MODULE_PATH = "/src/core/council/work/IndexedDbCouncilWorkIntentQueue.ts";

type BrowserClaim = {
  intent: {
    intentId: string;
    requester: string;
    objective: string;
    question: string;
    checkpoint: string;
  };
  ownerId: string;
  claimToken: string;
};

type RunningBrowser = {
  process: ChildProcess;
  browser: Browser;
  context: BrowserContext;
  page: Page;
};

const databaseName = `mysticos-council-crash-verification-${randomUUID()}`;
const intentId = `claimed-before-hard-kill-${databaseName}`;

async function killBrowserTree(child: ChildProcess): Promise<void> {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === "win32") {
    try {
      execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } catch (error) {
      // Windows can report a missing PID if Chromium exits between the state
      // check and taskkill. Accept that race only after Node observes exit.
      if (child.exitCode === null && child.signalCode === null) {
        await delay(100);
      }
      if (child.exitCode === null && child.signalCode === null) throw error;
    }
  } else {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
    }
  }
}

async function waitForExit(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) return;
  await new Promise<void>((resolve, reject) => {
    const onExit = () => {
      child.off("error", onError);
      resolve();
    };
    const onError = (error: Error) => {
      child.off("exit", onExit);
      reject(error);
    };
    child.once("exit", onExit);
    child.once("error", onError);
  });
}

async function launchBrowser(profileDir: string, baseUrl: string): Promise<RunningBrowser> {
  console.log("[crash-harness] launching Chromium");
  const activePortPath = join(profileDir, "DevToolsActivePort");
  // A hard-killed Chromium may leave its last endpoint file in the profile.
  // Never let a relaunch connect to that stale port.
  await rm(activePortPath, { force: true });
  const child = spawn(chromium.executablePath(), [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    "about:blank",
  ], {
    stdio: "ignore",
    detached: process.platform !== "win32",
    windowsHide: true,
  });

  child.once("error", () => undefined);
  let port: string | undefined;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error("Chromium exited before exposing its DevTools endpoint");
    }
    try {
      port = (await readFile(activePortPath, "utf8")).split(/\r?\n/, 1)[0]?.trim();
      if (port) break;
    } catch {
      // Chromium has not written DevToolsActivePort yet.
    }
    await delay(100);
  }
  if (!port) {
    await killBrowserTree(child);
    await waitForExit(child);
    throw new Error("Timed out waiting for Chromium DevToolsActivePort");
  }

  // Reading DevToolsActivePort is not enough: verify that the newly launched
  // process is actually serving the endpoint before asking Playwright to attach.
  let endpointReady = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error("Chromium exited while its DevTools endpoint was starting");
    }
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
        signal: AbortSignal.timeout(1000),
      });
      if (response.ok) {
        const version = await response.json() as { webSocketDebuggerUrl?: string };
        if (version.webSocketDebuggerUrl?.includes(`:${port}/`)) {
          endpointReady = true;
          break;
        }
      }
    } catch {
      // The newly started DevTools server may need another moment.
    }
    await delay(200);
  }
  if (!endpointReady) {
    throw new Error(`Chromium did not serve a fresh DevTools endpoint on port ${port}`);
  }

  console.log("[crash-harness] fresh DevTools endpoint verified; connecting CDP");
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, { timeout: 15000 });
  const context = browser.contexts()[0];
  if (!context) {
    await killBrowserTree(child);
    await waitForExit(child);
    throw new Error("Chromium did not expose its persistent default browser context");
  }
  const page = await context.newPage();
  console.log("[crash-harness] opening Vite page");
  await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
  return { process: child, browser, context, page };
}

async function hardKill(running: RunningBrowser): Promise<void> {
  // Do not call browser.close(): this test must terminate the actual Chromium
  // process tree while the page and IndexedDB connection are still alive.
  running.browser.on("disconnected", () => undefined);
  await killBrowserTree(running.process);
  await waitForExit(running.process);
}

async function main(): Promise<void> {
  const server = await createServer({
    configFile: "vite.config.ts",
    logLevel: "error",
    server: { host: HOST, port: 0, strictPort: false, hmr: false },
  });
  const profileDir = await mkdtemp(join(tmpdir(), PROFILE_PREFIX));
  let running: RunningBrowser | undefined;

  try {
    console.log("[crash-harness] starting Vite");
    await server.listen();
    console.log("[crash-harness] Vite ready");
    const address = server.httpServer?.address();
    if (!address || typeof address === "string") {
      throw new Error("Vite did not expose a TCP address for crash verification");
    }
    const baseUrl = `http://${HOST}:${address.port}`;

    running = await launchBrowser(profileDir, baseUrl);
    console.log("[crash-harness] publishing and claiming intent");
    const publishAndClaim = await running.page.evaluate(`(async () => {
      const { IndexedDbCouncilWorkIntentQueue } = await import(${JSON.stringify(MODULE_PATH)});
      const queue = new IndexedDbCouncilWorkIntentQueue({
        databaseName: ${JSON.stringify(databaseName)},
        channelName: ${JSON.stringify(databaseName + ":crash-verification")},
      });
      const published = await queue.publish({
        intentId: ${JSON.stringify(intentId)},
        requester: "BROWSER-CRASH-VERIFICATION",
        objective: "Recover an intent after abrupt browser process termination",
        question: "Can an expired in-flight claim be recovered after Chromium is killed?",
        checkpoint: "BROWSER-HARD-KILL-CLAIMED",
      });
      if (!published) throw new Error("Could not publish crash-verification intent");
      const claim = await queue.claimNext("process-that-will-be-killed", ${LEASE_MS});
      if (!claim) throw new Error("Could not claim crash-verification intent");
      return { claim, published };
    })()`) as { claim: BrowserClaim; published: boolean };

    if (!publishAndClaim.published || publishAndClaim.claim.intent.intentId !== intentId) {
      throw new Error("Pre-crash publish/claim did not return the expected intent");
    }

    // Kill the real Chromium process tree without closing the page, queue,
    // IndexedDB connection, or claim. The lease must expire before recovery.
    console.log("[crash-harness] forcibly terminating Chromium process tree");
    await hardKill(running);
    running = undefined;
    console.log("[crash-harness] Chromium exited; waiting for lease expiry");
    await delay(LEASE_MS + 500);

    console.log("[crash-harness] relaunching Chromium with the same profile");
    running = await launchBrowser(profileDir, baseUrl);
    console.log("[crash-harness] attempting recovery claim");
    const recovered = await running.page.evaluate(`(async () => {
      const { IndexedDbCouncilWorkIntentQueue } = await import(${JSON.stringify(MODULE_PATH)});
      const queue = new IndexedDbCouncilWorkIntentQueue({
        databaseName: ${JSON.stringify(databaseName)},
        channelName: ${JSON.stringify(databaseName + ":crash-verification")},
      });
      const size = await queue.size();
      const claim = await queue.claimNext("restarted-after-hard-kill", 5000);
      const acknowledged = claim ? await queue.acknowledge(claim) : false;
      queue.close();
      return {
        size,
        intentId: claim ? claim.intent.intentId : null,
        ownerId: claim ? claim.ownerId : null,
        acknowledged,
      };
    })()`) as {
      size: number;
      intentId: string | null;
      ownerId: string | null;
      acknowledged: boolean;
    };

    console.log("[crash-harness] recovery result", JSON.stringify(recovered));
    if (recovered.size !== 1 ||
        recovered.intentId !== intentId ||
        recovered.ownerId !== "restarted-after-hard-kill" ||
        recovered.acknowledged !== true) {
      throw new Error(`Hard-kill recovery failed: ${JSON.stringify(recovered)}`);
    }

    console.log("DURABLE_QUEUE_HARD_KILL_VERIFICATION=PASS");
    console.log("Chromium process tree: terminated without graceful context close");
    console.log("Claim at termination: remained persisted in IndexedDB");
    console.log("Expired lease after restart: reclaimed by new browser process");
    console.log("Recovered claim: acknowledged successfully");
    console.log(`Database: ${databaseName}`);

    const memoryDatabaseName = `mysticos-council-working-memory-hard-kill-${randomUUID()}`;
    const memoryModulePath = "/src/core/bicanh/consultation/memory/CouncilWorkingMemoryIndexedDbPersistence.ts";
    const operationDatabaseName = `mysticos-council-continuation-ledger-hard-kill-${randomUUID()}`;
    const operationLedgerModulePath = "/src/core/council/work/CouncilContinuationOperationLedger.ts";
    const operationInput = {
      rootWorkId: "SECRET-ROOT-WORK",
      sourceWorkId: "SECRET-SOURCE-WORK",
      checkpoint: "SECRET-CHECKPOINT",
      sourceNextWorkId: "SECRET-NEXT-WORK:INSPECT-REALITY",
      action: "INSPECT-REALITY",
      requestFingerprint: JSON.stringify([
        "SECRET-CONTINUATION-WORK",
        "SECRET-CHECKPOINT",
        "SECRET-OBJECTIVE",
        "SECRET-QUESTION",
        "https://secret.invalid/private-resource",
      ]),
    };
    console.log("[crash-harness] recording continuation operation attempts before hard kill");
    const operationBeforeKill = await running.page.evaluate(`(async () => {
      const { IndexedDbCouncilContinuationOperationLedger } = await import(${JSON.stringify(operationLedgerModulePath)});
      const ledger = new IndexedDbCouncilContinuationOperationLedger({
        databaseName: ${JSON.stringify(operationDatabaseName)},
      });
      await ledger.initialize();
      const first = await ledger.recordAttempt(${JSON.stringify(operationInput)});
      const second = await ledger.recordAttempt(${JSON.stringify(operationInput)});
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(${JSON.stringify(operationDatabaseName)});
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const rows = await new Promise((resolve, reject) => {
        const transaction = db.transaction("operation-attempts", "readonly");
        const request = transaction.objectStore("operation-attempts").getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      db.close();
      ledger.close();
      return { first, second, rows };
    })()`) as {
      first: { operationId: string; attemptCount: number; replayDetected: boolean };
      second: { operationId: string; attemptCount: number; replayDetected: boolean };
      rows: Array<Record<string, unknown>>;
    };
    const allowedOperationKeys = [
      "schemaVersion", "operationId", "rootWorkIdHash", "sourceWorkIdHash",
      "checkpointHash", "sourceNextWorkIdHash", "action", "requestFingerprintHash",
      "attemptCount", "firstSeenAt", "lastSeenAt",
    ];
    if (operationBeforeKill.first.operationId !== operationBeforeKill.second.operationId ||
        operationBeforeKill.first.attemptCount !== 1 ||
        operationBeforeKill.second.attemptCount !== 2 ||
        operationBeforeKill.second.replayDetected !== true ||
        operationBeforeKill.rows.length !== 1 ||
        Object.keys(operationBeforeKill.rows[0] ?? {}).sort().join("|") !== [...allowedOperationKeys].sort().join("|") ||
        JSON.stringify(operationBeforeKill.rows).includes("SECRET-") ||
        JSON.stringify(operationBeforeKill.rows).includes("secret.invalid")) {
      throw new Error(`Continuation operation ledger pre-kill verification failed: ${JSON.stringify(operationBeforeKill)}`);
    }
    console.log("[crash-harness] writing privacy-minimized Council working-memory metadata");
    const memoryWrite = await running.page.evaluate(`(async () => {
      const { CouncilWorkingMemoryIndexedDbPersistence } = await import(${JSON.stringify(memoryModulePath)});
      const persistence = new CouncilWorkingMemoryIndexedDbPersistence({
        databaseName: ${JSON.stringify(memoryDatabaseName)},
      });
      await persistence.initialize();
      await persistence.recordDecisionContext({
        workId: "SECRET-WORK-ID-DO-NOT-PERSIST",
        checkpoint: "SECRET-CHECKPOINT-DO-NOT-PERSIST",
        assessment: "OBSERVED",
        severity: "INFO",
        decisionReady: true,
        createdAt: new Date().toISOString(),
        requester: "SECRET-REQUESTER",
        objective: "SECRET-OBJECTIVE-DO-NOT-PERSIST",
        question: "SECRET-QUESTION-DO-NOT-PERSIST",
      });
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(${JSON.stringify(memoryDatabaseName)});
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const rows = await new Promise((resolve, reject) => {
        const transaction = db.transaction("decision-metadata", "readonly");
        const request = transaction.objectStore("decision-metadata").getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      db.close();
      persistence.close();
      return rows;
    })()`) as Array<Record<string, unknown>>;

    const allowedMetadataKeys = [
      "schemaVersion", "recordId", "eventType", "workIdHash", "checkpointHash",
      "assessment", "severity", "decisionReady", "recordedAt",
    ];
    const writtenMetadataRecord = memoryWrite[0];
    if (memoryWrite.length !== 1 ||
        !writtenMetadataRecord ||
        Object.keys(writtenMetadataRecord).sort().join("|") !== [...allowedMetadataKeys].sort().join("|") ||
        JSON.stringify(memoryWrite).includes("SECRET-")) {
      throw new Error(`Working-memory journal wrote unexpected or sensitive fields: ${JSON.stringify(memoryWrite)}`);
    }

    console.log("[crash-harness] forcibly terminating Chromium with working-memory journal committed");
    await hardKill(running);
    running = undefined;
    await delay(250);

    console.log("[crash-harness] reopening the same profile and working-memory database");
    running = await launchBrowser(profileDir, baseUrl);
    const memoryRecovery = await running.page.evaluate(`(async () => {
      const { CouncilWorkingMemoryIndexedDbPersistence } = await import(${JSON.stringify(memoryModulePath)});
      const persistence = new CouncilWorkingMemoryIndexedDbPersistence({
        databaseName: ${JSON.stringify(memoryDatabaseName)},
      });
      await persistence.initialize();
      const records = persistence.getRecoveredMetadata();
      persistence.close();
      return records;
    })()`) as Array<Record<string, unknown>>;

    const recoveredMetadataRecord = memoryRecovery[0];
    if (memoryRecovery.length !== 1 ||
        !recoveredMetadataRecord ||
        recoveredMetadataRecord.eventType !== "DECISION_CONTEXT" ||
        recoveredMetadataRecord.assessment !== "OBSERVED" ||
        recoveredMetadataRecord.decisionReady !== true ||
        typeof recoveredMetadataRecord.workIdHash !== "string" ||
        typeof recoveredMetadataRecord.checkpointHash !== "string" ||
        JSON.stringify(memoryRecovery).includes("SECRET-")) {
      throw new Error(`Working-memory metadata hard-kill recovery failed: ${JSON.stringify(memoryRecovery)}`);
    }

    console.log("COUNCIL_WORKING_MEMORY_HARD_KILL_VERIFICATION=PASS");
    console.log("IndexedDB metadata survived abrupt Chromium process termination");
    console.log("Persisted schema contains only allowlisted hashed identity and outcome metadata");
    console.log("Raw work ID, checkpoint, requester, objective, and question were not persisted");

    console.log("[crash-harness] verifying continuation operation ledger after browser restart");
    const operationAfterRestart = await running.page.evaluate(`(async () => {
      const { IndexedDbCouncilContinuationOperationLedger } = await import(${JSON.stringify(operationLedgerModulePath)});
      const ledger = new IndexedDbCouncilContinuationOperationLedger({
        databaseName: ${JSON.stringify(operationDatabaseName)},
      });
      await ledger.initialize();
      const recoveredAttempt = await ledger.recordAttempt(${JSON.stringify(operationInput)});
      ledger.close();
      return recoveredAttempt;
    })()`) as { operationId: string; attemptCount: number; replayDetected: boolean };
    if (operationAfterRestart.operationId !== operationBeforeKill.first.operationId ||
        operationAfterRestart.attemptCount !== 3 ||
        operationAfterRestart.replayDetected !== true) {
      throw new Error(`Continuation operation ledger hard-kill recovery failed: ${JSON.stringify(operationAfterRestart)}`);
    }
    console.log("COUNCIL_CONTINUATION_OPERATION_LEDGER_HARD_KILL_VERIFICATION=PASS");
    console.log("Stable operation identity and replay count survived abrupt Chromium termination");
    console.log("Only hashed provenance and allowlisted action/attempt metadata were persisted");

    // Inject a structurally plausible row with an unexpected sensitive field.
    // A fresh persistence instance must reject the entire journal on initialize.
    console.log("[crash-harness] injecting malformed working-memory metadata");
    const malformedMetadataCheck = await running.page.evaluate(`(async () => {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(${JSON.stringify(memoryDatabaseName)});
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise((resolve, reject) => {
        const transaction = db.transaction("decision-metadata", "readwrite");
        transaction.objectStore("decision-metadata").put({
          schemaVersion: 1,
          recordId: "f".repeat(64),
          eventType: "DECISION_CONTEXT",
          workIdHash: "a".repeat(64),
          checkpointHash: "b".repeat(64),
          assessment: "OBSERVED",
          severity: "INFO",
          decisionReady: true,
          recordedAt: new Date().toISOString(),
          unexpectedSensitiveField: "MUST-REJECT-THIS-PLAINTEXT",
        });
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
      db.close();

      const { CouncilWorkingMemoryIndexedDbPersistence } = await import(${JSON.stringify(memoryModulePath)});
      const persistence = new CouncilWorkingMemoryIndexedDbPersistence({
        databaseName: ${JSON.stringify(memoryDatabaseName)},
      });
      let rejected = false;
      let rejectionMessage = "";
      try {
        await persistence.initialize();
      } catch (error) {
        rejected = true;
        rejectionMessage = error instanceof Error ? error.message : String(error);
      } finally {
        persistence.close();
      }
      return { rejected, rejectionMessage };
    })()`) as { rejected: boolean; rejectionMessage: string };

    if (!malformedMetadataCheck.rejected ||
        !malformedMetadataCheck.rejectionMessage.includes("Malformed or non-allowlisted")) {
      throw new Error(`Malformed working-memory metadata was not rejected: ${JSON.stringify(malformedMetadataCheck)}`);
    }
    console.log("COUNCIL_WORKING_MEMORY_MALFORMED_RECORD_REJECTION=PASS");
    console.log("Unknown sensitive fields cause initialize() to reject the journal");

    // Exercise the real GenesisActivation composition in a non-test browser
    // environment, then inspect the actual singleton sources injected by boot.
    console.log("[crash-harness] verifying production Genesis queue wiring");
    const genesisWiring = await running.page.evaluate(`(async () => {
      const [boot, security, testContext, queueModule, activationModule, runtimeModule] =
        await Promise.all([
          import("/src/core/BootSequence.ts"),
          import("/src/core/security/context/SecurityContextManager.ts"),
          import("/src/core/security/context/__tests__/createTestSecurityContext.ts"),
          import("/src/core/council/work/IndexedDbCouncilWorkIntentQueue.ts"),
          import("/src/core/council/work/CouncilAutonomousActivation.ts"),
          import("/src/core/council/work/CouncilAutonomousWorkRuntime.ts"),
        ]);

      // This harness runs against the standalone Vite dev server, not Vitest.
      // Imported application modules may have started the singleton runtime as
      // part of their module graph. Drain that lifecycle before exercising the
      // explicit GenesisActivation source-injection path.
      await boot.GenesisDeactivation();

      security.securityContextManager.setContext(testContext.createTestSecurityContext());
      await boot.GenesisActivation();

      const activationSource = activationModule.councilAutonomousActivation.intentSource;
      const runtimeSource = runtimeModule.councilAutonomousWorkRuntime.intentSource;
      const activationUsesIndexedDb = activationSource instanceof queueModule.IndexedDbCouncilWorkIntentQueue;
      const runtimeUsesSameIndexedDbQueue =
        runtimeSource instanceof queueModule.IndexedDbCouncilWorkIntentQueue &&
        runtimeSource === activationSource;

      await boot.GenesisDeactivation();
      if (activationUsesIndexedDb && typeof activationSource.close === "function") {
        activationSource.close();
      }

      return {
        activationUsesIndexedDb,
        runtimeUsesSameIndexedDbQueue,
      };
    })()`) as {
      mode: string;
      activationUsesIndexedDb: boolean;
      runtimeUsesSameIndexedDbQueue: boolean;
    };

    console.log("[crash-harness] Genesis wiring result", JSON.stringify(genesisWiring));
    if (!genesisWiring.activationUsesIndexedDb || !genesisWiring.runtimeUsesSameIndexedDbQueue) {
      throw new Error(`Production Genesis did not inject one shared IndexedDB queue: ${JSON.stringify(genesisWiring)}`);
    }

    console.log("GENESIS_DURABLE_QUEUE_WIRING_VERIFICATION=PASS");
    console.log("GenesisActivation: selected IndexedDB queue outside test mode");
    console.log("CouncilAutonomousActivation and CouncilAutonomousWorkRuntime: same durable queue instance");
  } finally {
    if (running) {
      try {
        await killBrowserTree(running.process);
        await waitForExit(running.process);
      } catch {
        // Preserve the primary verification failure while still cleaning up.
      }
    }
    await server.close();
    // Windows may release Chromium child-process file handles shortly after
    // taskkill returns. Retry recursive removal instead of allowing a transient
    // ENOTEMPTY to mask the actual crash/recovery assertion result.
    try {
      await rm(profileDir, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 300,
      });
    } catch (cleanupError) {
      console.warn("CRASH_HARNESS_PROFILE_CLEANUP_WARNING", cleanupError);
      console.warn(`Temporary profile left for manual cleanup: ${profileDir}`);
    }
  }
}

main().catch((error) => {
  console.error("DURABLE_QUEUE_HARD_KILL_VERIFICATION=FAIL");
  console.error(error);
  process.exitCode = 1;
});
