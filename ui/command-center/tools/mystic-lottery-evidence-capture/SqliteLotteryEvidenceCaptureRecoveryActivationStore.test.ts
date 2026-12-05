import { mkdtempSync, rmSync } from "node:fs";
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
