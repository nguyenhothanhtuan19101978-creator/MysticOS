import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
  type CouncilRealityRecoveryAuditEvent,
} from "../CouncilRealityInspectionRecoveryAudit";
import {
  CouncilRealityInspectionFileRecoveryAuditStore,
} from "../CouncilRealityInspectionFileRecoveryAuditStore";

const directories: string[] = [];

async function createStore() {
  const directory = await mkdtemp(join(tmpdir(), "mysticos-recovery-audit-"));
  directories.push(directory);
  return {
    directory,
    store: new CouncilRealityInspectionFileRecoveryAuditStore({ directory }),
  };
}

function createEvent(
  previousEventHash: string | null,
  eventId: string,
  reason = "Reviewed producer boundary and retained fail-closed state.",
): CouncilRealityRecoveryAuditEvent {
  const payload = {
    schemaVersion: 1 as const,
    eventId,
    operationIdHash: "a".repeat(64),
    operatorId: "operator-01",
    capability: COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
    decision: "CONFIRM_OUTCOME_UNKNOWN" as const,
    reason,
    recordedAt: "2026-11-08T10:00:00.000Z",
    previousEventHash,
  };
  return Object.freeze({
    ...payload,
    eventHash: createHash("sha256").update(JSON.stringify(payload), "utf8").digest("hex"),
  });
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true }),
  ));
});

describe("CouncilRealityInspectionFileRecoveryAuditStore", () => {
  it("persists events and verifies the chain after constructing a new store instance", async () => {
    const { directory, store } = await createStore();
    const first = createEvent(null, "event-1");
    await store.append(first);

    const restarted = new CouncilRealityInspectionFileRecoveryAuditStore({ directory });
    expect(await restarted.getLatestEventHash()).toBe(first.eventHash);

    const second = createEvent(first.eventHash, "event-2");
    await restarted.append(second);
    expect(await store.getLatestEventHash()).toBe(second.eventHash);
  });

  it("rejects tampered records and refuses to append to a broken chain", async () => {
    const { directory, store } = await createStore();
    await store.append(createEvent(null, "event-tamper"));
    const logPath = join(directory, "recovery-audit.jsonl");
    const raw = await readFile(logPath, "utf8");
    await writeFile(logPath, raw.replace("Reviewed producer boundary", "Tampered producer boundary"), "utf8");

    await expect(store.getLatestEventHash()).rejects.toThrow("hash verification failed");
    await expect(store.append(createEvent(null, "event-after-tamper"))).rejects.toThrow(
      "hash verification failed",
    );
  });

  it("serializes concurrent writers and rejects a stale chain head", async () => {
    const { store } = await createStore();
    const first = createEvent(null, "concurrent-1");
    const second = createEvent(null, "concurrent-2");
    const results = await Promise.allSettled([
      store.append(first),
      store.append(second),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    const head = await store.getLatestEventHash();
    expect([first.eventHash, second.eventHash]).toContain(head);
  });

  it("rejects an incomplete trailing record instead of repairing the log", async () => {
    const { directory, store } = await createStore();
    const logPath = join(directory, "recovery-audit.jsonl");
    await writeFile(logPath, "{incomplete", "utf8");
    await expect(store.getLatestEventHash()).rejects.toThrow("incomplete trailing record");
  });
});
