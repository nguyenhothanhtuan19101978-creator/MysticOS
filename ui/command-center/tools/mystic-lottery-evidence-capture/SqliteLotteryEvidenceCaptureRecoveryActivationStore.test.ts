import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SqliteLotteryEvidenceCaptureRecoveryActivationStore } from "./SqliteLotteryEvidenceCaptureRecoveryActivationStore.js";
import type { LotteryEvidenceCaptureRecoveryLiveStatePointer } from "./LotteryEvidenceCaptureRecoveryActivation.js";

function withDatabase(run: (path: string) => Promise<void>): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), "mystic-recovery-activation-"));
  const path = join(root, "activation.sqlite");
  return run(path).finally(() => {
    rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });
}


function waitForFile(path: string, timeoutMs = 10_000): Promise<void> {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const poll = (): void => {
      if (existsSync(path)) return resolve();
      if (Date.now() - started >= timeoutMs) return reject(new Error("Timed out waiting for child-process barrier"));
      setTimeout(poll, 10);
    };
    poll();
  });
}

function runCasProcess(input: {
  readonly databasePath: string;
  readonly readyPath: string;
  readonly startPath: string;
  readonly activationId: string;
}): Promise<{ readonly committed: boolean; readonly current: LotteryEvidenceCaptureRecoveryLiveStatePointer | null }> {
  const source = `
    import { existsSync, writeFileSync } from "node:fs";
    import { setTimeout as delay } from "node:timers/promises";
    import { SqliteLotteryEvidenceCaptureRecoveryActivationStore } from "./tools/mystic-lottery-evidence-capture/SqliteLotteryEvidenceCaptureRecoveryActivationStore.js";
    const [databasePath, readyPath, startPath, activationId] = process.argv.slice(1);
    const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
    writeFileSync(readyPath, "ready");
    while (!existsSync(startPath)) await delay(5);
    try {
      const committed = await store.compareAndSwap({
        expectedGeneration: 0,
        next: { generation: 1, activationId, payloadDigest: "a".repeat(64),
          auditStoreId: "audit-target-001", archiveStoreId: "archive-target-001" }
      });
      const current = await store.readCurrent();
      process.stdout.write(JSON.stringify({ committed, current }));
    } finally { store.close(); }
  `;
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--import", "tsx", "--input-type=module", "-e", source,
      input.databasePath, input.readyPath, input.startPath, input.activationId],
      { cwd: process.cwd(), windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", chunk => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", chunk => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", code => {
      if (code !== 0) return reject(new Error("CAS child process failed (" + code + "): " + stderr));
      try { resolve(JSON.parse(stdout)); }
      catch { reject(new Error("CAS child process returned invalid JSON: " + stdout + " " + stderr)); }
    });
  });
}

function pointer(generation: number, activationId = "restore-001"): LotteryEvidenceCaptureRecoveryLiveStatePointer {
  return Object.freeze({
    generation,
    activationId,
    payloadDigest: "a".repeat(64),
    auditStoreId: "audit-target-001",
    archiveStoreId: "archive-target-001",
  });
}

describe("SqliteLotteryEvidenceCaptureRecoveryActivationStore", () => {
  it("requires a persistent database path", () => {
    expect(() => new SqliteLotteryEvidenceCaptureRecoveryActivationStore(":memory:"))
      .toThrow(/persistent sqlite path/i);
    expect(() => new SqliteLotteryEvidenceCaptureRecoveryActivationStore("  "))
      .toThrow(/persistent sqlite path/i);
  });

  it("starts with no active pointer", async () => withDatabase(async path => {
    const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    await expect(store.readCurrent()).resolves.toBeNull();
    store.close();
  }));

  it("persists the exact pointer across close and reopen", async () => withDatabase(async path => {
    const first = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    const expected = pointer(1);
    await expect(first.compareAndSwap({ expectedGeneration: 0, next: expected })).resolves.toBe(true);
    await expect(first.readCurrent()).resolves.toEqual(expected);
    first.close();

    const reopened = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    await expect(reopened.readCurrent()).resolves.toEqual(expected);
    reopened.close();
  }));

  it("rejects a stale generation without changing the current pointer", async () => withDatabase(async path => {
    const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    const first = pointer(1);
    await expect(store.compareAndSwap({ expectedGeneration: 0, next: first })).resolves.toBe(true);
    await expect(store.compareAndSwap({ expectedGeneration: 0, next: pointer(1, "stale") }))
      .resolves.toBe(false);
    await expect(store.readCurrent()).resolves.toEqual(first);
    store.close();
  }));

  it("allows only one competing connection to win the same generation", async () => withDatabase(async path => {
    const first = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    const second = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    const results = await Promise.all([
      first.compareAndSwap({ expectedGeneration: 0, next: pointer(1, "operator-a") }),
      second.compareAndSwap({ expectedGeneration: 0, next: pointer(1, "operator-b") }),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
    const current = await first.readCurrent();
    expect(current?.generation).toBe(1);
    expect(["operator-a", "operator-b"]).toContain(current?.activationId);
    first.close();
    second.close();
  }));


  it("allows exactly one of two independent OS processes to win the same generation", async () => {
    const root = mkdtempSync(join(tmpdir(), "mystic-recovery-activation-process-"));
    const databasePath = join(root, "activation.sqlite");
    const startPath = join(root, "start");
    const readyA = join(root, "ready-a");
    const readyB = join(root, "ready-b");
    const parent = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
    try {
      const processA = runCasProcess({ databasePath, readyPath: readyA, startPath, activationId: "process-a" });
      const processB = runCasProcess({ databasePath, readyPath: readyB, startPath, activationId: "process-b" });
      await Promise.all([waitForFile(readyA), waitForFile(readyB)]);
      writeFileSync(startPath, "go");
      const [resultA, resultB] = await Promise.all([processA, processB]);
      expect([resultA.committed, resultB.committed].filter(Boolean)).toHaveLength(1);
      expect(resultA.current).toEqual(resultB.current);
      expect(resultA.current?.generation).toBe(1);
      expect(["process-a", "process-b"]).toContain(resultA.current?.activationId);
      await expect(parent.readCurrent()).resolves.toEqual(resultA.current);
    } finally {
      parent.close();
      rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }, 20_000);


  it("recovers with no pointer when a process is terminated before COMMIT", async () => {
    const root = mkdtempSync(join(tmpdir(), "mystic-recovery-activation-precommit-"));
    const databasePath = join(root, "activation.sqlite");
    const readyPath = join(root, "transaction-open");
    const initializer = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
    initializer.close();

    const source = `
      import { DatabaseSync } from "node:sqlite";
      import { writeFileSync } from "node:fs";
      const [databasePath, readyPath] = process.argv.slice(1);
      const db = new DatabaseSync(databasePath);
      db.exec("PRAGMA busy_timeout = 5000");
      db.exec("BEGIN IMMEDIATE");
      db.prepare(
        "INSERT INTO lottery_evidence_capture_recovery_live_pointer " +
        "(singleton_id, generation, activation_id, payload_digest, audit_store_id, archive_store_id) " +
        "VALUES (1, 1, ?, ?, ?, ?)"
      ).run("uncommitted-candidate", "a".repeat(64), "audit-target-001", "archive-target-001");
      const keepAlive = setInterval(() => {}, 1_000);
      writeFileSync(readyPath, "uncommitted-write-visible-inside-child");
      await new Promise(() => {});
      clearInterval(keepAlive);
    `;
    const child = spawn(process.execPath, ["--input-type=module", "-e", source, databasePath, readyPath],
      { cwd: process.cwd(), windowsHide: true, stdio: "ignore" });
    const exited = new Promise<{ readonly code: number | null; readonly signal: NodeJS.Signals | null }>(
      resolve => child.once("close", (code, signal) => resolve({ code, signal })),
    );
    try {
      await waitForFile(readyPath);
      child.kill();
      const termination = await exited;
      expect(termination.code).not.toBe(0);

      const recovered = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await expect(recovered.readCurrent()).resolves.toBeNull();
      const committed = pointer(1, "post-restart-valid-candidate");
      await expect(recovered.compareAndSwap({ expectedGeneration: 0, next: committed })).resolves.toBe(true);
      await expect(recovered.readCurrent()).resolves.toEqual(committed);
      recovered.close();
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill();
      rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }, 20_000);


  it("recovers the committed pointer when a process dies before returning its CAS result", async () => {
    const root = mkdtempSync(join(tmpdir(), "mystic-recovery-activation-postcommit-"));
    const databasePath = join(root, "activation.sqlite");
    const committedPath = join(root, "commit-complete");
    const expected = pointer(1, "committed-before-response");
    const source = `
      import { writeFileSync } from "node:fs";
      import { SqliteLotteryEvidenceCaptureRecoveryActivationStore } from "./tools/mystic-lottery-evidence-capture/SqliteLotteryEvidenceCaptureRecoveryActivationStore.js";
      const [databasePath, committedPath] = process.argv.slice(1);
      const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await store.compareAndSwap({
        expectedGeneration: 0,
        next: { generation: 1, activationId: "committed-before-response",
          payloadDigest: "a".repeat(64), auditStoreId: "audit-target-001",
          archiveStoreId: "archive-target-001" }
      });
      writeFileSync(committedPath, "COMMIT returned; caller response intentionally withheld");
      await new Promise(() => {});
    `;
    const child = spawn(process.execPath, ["--import", "tsx", "--input-type=module", "-e", source,
      databasePath, committedPath],
      { cwd: process.cwd(), windowsHide: true, stdio: "ignore" });
    try {
      await waitForFile(committedPath);
      const exited = new Promise<{ readonly code: number | null; readonly signal: NodeJS.Signals | null }>(
        resolve => child.once("close", (code, signal) => resolve({ code, signal })),
      );
      child.kill();
      const termination = await exited;
      expect(termination.code).not.toBe(0);

      const recovered = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await expect(recovered.readCurrent()).resolves.toEqual(expected);
      await expect(recovered.compareAndSwap({
        expectedGeneration: 0,
        next: pointer(1, "retry-must-not-overwrite"),
      })).resolves.toBe(false);
      await expect(recovered.readCurrent()).resolves.toEqual(expected);
      recovered.close();
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill();
      rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }, 20_000);


  it("recovers a committed pointer from WAL after process termination and preserves it through checkpoint", async () => {
    const root = mkdtempSync(join(tmpdir(), "mystic-recovery-activation-wal-"));
    const databasePath = join(root, "activation.sqlite");
    const committedPath = join(root, "wal-commit-complete");
    const expected = pointer(1, "wal-committed-candidate");
    const source = `
      import { writeFileSync } from "node:fs";
      import { DatabaseSync } from "node:sqlite";
      import { SqliteLotteryEvidenceCaptureRecoveryActivationStore } from "./tools/mystic-lottery-evidence-capture/SqliteLotteryEvidenceCaptureRecoveryActivationStore.js";
      const [databasePath, committedPath] = process.argv.slice(1);
      const pragmaDb = new DatabaseSync(databasePath);
      pragmaDb.exec("PRAGMA wal_autocheckpoint = 0");
      pragmaDb.close();
      const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await store.compareAndSwap({
        expectedGeneration: 0,
        next: { generation: 1, activationId: "wal-committed-candidate",
          payloadDigest: "a".repeat(64), auditStoreId: "audit-target-001",
          archiveStoreId: "archive-target-001" }
      });
      const keepAlive = setInterval(() => {}, 1_000);
      writeFileSync(committedPath, "commit-complete-wal-connection-still-open");
      await new Promise(() => {});
      clearInterval(keepAlive);
    `;
    const child = spawn(process.execPath, ["--import", "tsx", "--input-type=module", "-e", source,
      databasePath, committedPath],
      { cwd: process.cwd(), windowsHide: true, stdio: "ignore" });
    try {
      await waitForFile(committedPath);
      const walPath = databasePath + "-wal";
      expect(existsSync(walPath)).toBe(true);
      expect(statSync(walPath).size).toBeGreaterThan(32);

      const exited = new Promise<{ readonly code: number | null; readonly signal: NodeJS.Signals | null }>(
        resolve => child.once("close", (code, signal) => resolve({ code, signal })),
      );
      child.kill();
      const termination = await exited;
      expect(termination.code).not.toBe(0);

      const recovered = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await expect(recovered.readCurrent()).resolves.toEqual(expected);
      recovered.close();

      const checkpointDb = new DatabaseSync(databasePath);
      const checkpoint = checkpointDb.prepare("PRAGMA wal_checkpoint(TRUNCATE)").get() as {
        readonly busy: number; readonly log: number; readonly checkpointed: number;
      };
      expect(checkpoint.busy).toBe(0);
      checkpointDb.close();

      const afterCheckpoint = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await expect(afterCheckpoint.readCurrent()).resolves.toEqual(expected);
      await expect(afterCheckpoint.compareAndSwap({
        expectedGeneration: 0,
        next: pointer(1, "wal-retry-must-not-overwrite"),
      })).resolves.toBe(false);
      await expect(afterCheckpoint.readCurrent()).resolves.toEqual(expected);
      afterCheckpoint.close();
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill();
      rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }, 20_000);

  it("preserves monotonic activation state across combined process contention, crashes, WAL recovery, and checkpoint", async () => {
    const root = mkdtempSync(join(tmpdir(), "mystic-recovery-activation-combined-"));
    const databasePath = join(root, "activation.sqlite");
    const startPath = join(root, "start-competing-processes");
    const readyA = join(root, "ready-a");
    const readyB = join(root, "ready-b");
    const generationTwoPath = join(root, "generation-two-committed");
    const expectedGenerationTwo = pointer(2, "combined-postcommit-winner");
    const parent = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
    let postCommitChild: ReturnType<typeof spawn> | undefined;
    try {
      const processA = runCasProcess({ databasePath, readyPath: readyA, startPath, activationId: "combined-process-a" });
      const processB = runCasProcess({ databasePath, readyPath: readyB, startPath, activationId: "combined-process-b" });
      await Promise.all([waitForFile(readyA), waitForFile(readyB)]);
      writeFileSync(startPath, "go");
      const [resultA, resultB] = await Promise.all([processA, processB]);
      expect([resultA.committed, resultB.committed].filter(Boolean)).toHaveLength(1);
      expect(resultA.current).toEqual(resultB.current);
      expect(resultA.current?.generation).toBe(1);
      await expect(parent.readCurrent()).resolves.toEqual(resultA.current);

      const postCommitSource = [
        "import { writeFileSync } from \"node:fs\";",
        "import { SqliteLotteryEvidenceCaptureRecoveryActivationStore } from \"./tools/mystic-lottery-evidence-capture/SqliteLotteryEvidenceCaptureRecoveryActivationStore.js\";",
        "const [databasePath, markerPath] = process.argv.slice(1);",
        "const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);",
        "await store.compareAndSwap({ expectedGeneration: 1, next: { generation: 2, activationId: \"combined-postcommit-winner\", payloadDigest: \"a\".repeat(64), auditStoreId: \"audit-target-001\", archiveStoreId: \"archive-target-001\" } });",
        "const keepAlive = setInterval(() => {}, 1000);",
        "writeFileSync(markerPath, \"commit-complete\");",
        "await new Promise(() => {});",
        "clearInterval(keepAlive);",
      ].join("\n");
      postCommitChild = spawn(process.execPath, ["--import", "tsx", "--input-type=module", "-e", postCommitSource, databasePath, generationTwoPath],
        { cwd: process.cwd(), windowsHide: true, stdio: "ignore" });
      await waitForFile(generationTwoPath);
      const walPath = databasePath + "-wal";
      expect(existsSync(walPath)).toBe(true);
      expect(statSync(walPath).size).toBeGreaterThan(32);
      const committedProcess = postCommitChild;
      const postCommitExit = new Promise<{ readonly code: number | null; readonly signal: NodeJS.Signals | null }>(
        resolve => committedProcess.once("close", (code, signal) => resolve({ code, signal })),
      );
      committedProcess.kill();
      const postCommitTermination = await postCommitExit;
      expect(postCommitTermination.code).not.toBe(0);
      const recovered = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await expect(recovered.readCurrent()).resolves.toEqual(expectedGenerationTwo);
      recovered.close();

      const checkpointDb = new DatabaseSync(databasePath);
      const checkpoint = checkpointDb.prepare("PRAGMA wal_checkpoint(TRUNCATE)").get() as {
        readonly busy: number; readonly log: number; readonly checkpointed: number;
      };
      expect(checkpoint.busy).toBe(0);
      checkpointDb.close();
      const afterCheckpoint = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await expect(afterCheckpoint.readCurrent()).resolves.toEqual(expectedGenerationTwo);
      afterCheckpoint.close();

      const preCommitPath = join(root, "generation-three-uncommitted");
      const preCommitSource = [
        "import { DatabaseSync } from \"node:sqlite\";",
        "import { writeFileSync } from \"node:fs\";",
        "const [databasePath, markerPath] = process.argv.slice(1);",
        "const db = new DatabaseSync(databasePath);",
        "db.exec(\"PRAGMA busy_timeout = 5000\");",
        "db.exec(\"BEGIN IMMEDIATE\");",
        "db.prepare(\"UPDATE lottery_evidence_capture_recovery_live_pointer SET generation = 3, activation_id = ?, payload_digest = ?, audit_store_id = ?, archive_store_id = ? WHERE singleton_id = 1\").run(\"uncommitted-generation-three\", \"b\".repeat(64), \"audit-target-002\", \"archive-target-002\");",
        "const keepAlive = setInterval(() => {}, 1000);",
        "writeFileSync(markerPath, \"generation-three-uncommitted\");",
        "await new Promise(() => {});",
        "clearInterval(keepAlive);",
      ].join("\n");
      const preCommitChild = spawn(process.execPath, ["--input-type=module", "-e", preCommitSource, databasePath, preCommitPath],
        { cwd: process.cwd(), windowsHide: true, stdio: "ignore" });
      await waitForFile(preCommitPath);
      const preCommitExit = new Promise<{ readonly code: number | null; readonly signal: NodeJS.Signals | null }>(
        resolve => preCommitChild.once("close", (code, signal) => resolve({ code, signal })),
      );
      preCommitChild.kill();
      const preCommitTermination = await preCommitExit;
      expect(preCommitTermination.code).not.toBe(0);

      const finalStore = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(databasePath);
      await expect(finalStore.readCurrent()).resolves.toEqual(expectedGenerationTwo);
      await expect(finalStore.compareAndSwap({ expectedGeneration: 1, next: pointer(2, "combined-stale-retry") }))
        .resolves.toBe(false);
      await expect(finalStore.readCurrent()).resolves.toEqual(expectedGenerationTwo);
      finalStore.close();
    } finally {
      if (postCommitChild && postCommitChild.exitCode === null && postCommitChild.signalCode === null) postCommitChild.kill();
      parent.close();
      rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }, 30_000);

  it("rejects malformed or non-consecutive pointer updates before writing", async () => withDatabase(async path => {
    const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    await expect(store.compareAndSwap({
      expectedGeneration: 0,
      next: { ...pointer(1), payloadDigest: "not-a-digest" },
    })).rejects.toThrow(/cas request is malformed/i);
    await expect(store.compareAndSwap({
      expectedGeneration: 0,
      next: pointer(2),
    })).rejects.toThrow(/cas request is malformed/i);
    await expect(store.readCurrent()).resolves.toBeNull();
    store.close();
  }));

  it("rejects operations after close", async () => withDatabase(async path => {
    const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(path);
    store.close();
    await expect(store.readCurrent()).rejects.toThrow(/closed/i);
    await expect(store.compareAndSwap({ expectedGeneration: 0, next: pointer(1) }))
      .rejects.toThrow(/closed/i);
  }));
});
