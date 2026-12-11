import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { SqliteLotteryEvidenceCapturePreparedAnchorStore } from "./SqliteLotteryEvidenceCapturePreparedAnchorStore.js";
import {
  InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider,
  parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";

const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "anchor-worker-request",
  sourceId: "anchor-worker-source",
  publisherId: "anchor-worker-publisher",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/rules.pdf",
  requestedBy: "synthetic-operator",
  requestedAt: "2026-12-05T00:00:00.000Z",
  purpose: "Synthetic worker anchor integration test",
  targetType: "issuer",
  targetId: "anchor-worker-issuer",
  expectedMediaTypes: ["application/pdf"],
};

function createFixture(options?: {
  failThirdAnchorRead?: boolean;
  loseSecondAnchorCommitResponse?: boolean;
}) {
  const directory = mkdtempSync(
    join(tmpdir(), "mystic-worker-independent-anchor-"),
  );
  const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
  const archiveKeys = generateKeyPairSync("ed25519");
  const anchorKeys = generateKeyPairSync("ed25519");
  const trustedArchiveKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === "archive-test-key" && keyVersion === 1
        ? { publicKey: archiveKeys.publicKey, status: "trusted" as const }
        : null,
  };
  const trustedAnchorKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === "anchor-test-key" && keyVersion === 1
        ? { publicKey: anchorKeys.publicKey, status: "trusted" as const }
        : null,
  };
  const audit = new SqliteLotteryEvidenceCaptureAuditSink(
    join(directory, "audit.sqlite"),
    host.dependency,
    {
      batchSize: 1,
      privateKey: archiveKeys.privateKey,
      now: () => new Date("2026-12-05T00:00:00.000Z"),
    },
  );
  const archive =
    new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
      join(directory, "archive.sqlite"),
      trustedArchiveKeys,
      host.dependency,
    );
  const preparedStore = new SqliteLotteryEvidenceCapturePreparedAnchorStore(
    join(directory, "prepared-anchor.sqlite"),
    host.dependency,
  );
  const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
    join(directory, "attempts.sqlite"),
    host.dependency,
  );
  const innerAnchorProvider =
    new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
  let anchorReadCount = 0;
  let anchorAppendCount = 0;
  let captureCount = 0;
  const anchorProvider = {
    readLatest: async () => {
      anchorReadCount += 1;
      if (options?.failThirdAnchorRead && anchorReadCount === 3) {
        throw new Error("synthetic anchor authority unavailable");
      }
      return innerAnchorProvider.readLatest();
    },
    compareAndAppend: async (
      input: Parameters<typeof innerAnchorProvider.compareAndAppend>[0],
    ) => {
      anchorAppendCount += 1;
      const result = await innerAnchorProvider.compareAndAppend(input);
      if (options?.loseSecondAnchorCommitResponse && anchorAppendCount === 2) {
        throw new Error("synthetic anchor commit response lost");
      }
      return result;
    },
  };
  let clock = Date.parse("2026-12-05T00:01:00.000Z");
  const now = () => new Date((clock += 1_000));
  const worker = new LotteryEvidenceCaptureWorker({
      dependency: host.dependency,
    transport: {
      capture: async () => {
        captureCount += 1;
        return {
          status: 200,
          finalUrl: request.sourceUrl,
          redirectChain: [],
          headers: { "content-type": "application/pdf" },
          body: new TextEncoder().encode("%PDF synthetic anchor integration"),
        };
      },
    },
    store: { putIfAbsent: async (input) => ({ storageKey: input.key }) },
    audit,
    checkpointArchive: {
      outbox: audit,
      publisher: archive,
      reader: archive,
      trustedKeys: trustedArchiveKeys,
      privateKey: archiveKeys.privateKey,
      keyId: "archive-test-key",
      keyVersion: 1,
    },
    independentRecoveryAnchor: {
      provider: anchorProvider,
      trustedKeys: trustedAnchorKeys,
      preparedStore,
      dependency: host.dependency,
      privateKey: anchorKeys.privateKey,
      keyId: "anchor-test-key",
      keyVersion: 1,
    },
    ledger,
    maxResponseBytes: 1024,
    timeoutMs: 5_000,
    leaseOwner: "worker-independent-anchor-test",
    createLeaseToken: () => "anchor-worker-lease",
    leaseDurationMs: 60_000,
    workerVersion: "mystic-capture-worker-test-1",
    policyVersion: "mystic-capture-policy-test-1",
    now,
  });
  return {
    directory,
    audit,
    archive,
    preparedStore,
    ledger,
    innerAnchorProvider,
    worker,
    getCaptureCount: () => captureCount,
    expireLease: () => {
      clock += 61_000;
    },
    close() {
      ledger.close();
      preparedStore.close();
      host.close();
      archive.close();
      audit.close();
      rmSync(directory, { recursive: true, force: true });
    },
  };
}

describe("LotteryEvidenceCaptureWorker independent recovery anchor gate", () => {
  it("marks a capture audited only after archive recovery and anchor readback", async () => {
    const fixture = createFixture();
    try {
      await fixture.worker.capture(request, "anchor-worker-capture");
      expect(await fixture.ledger.get("anchor-worker-capture")).toMatchObject({
        status: "audited",
      });
      const head = await fixture.innerAnchorProvider.readLatest();
      expect(head?.anchorSequence).toBe(2);
      const statement =
        parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
          head!.canonicalStatement,
        );
      expect(statement.auditEventSequence).toBe(1);
      expect(statement.archiveSequence).toBe(1);
      expect(statement.checkpointSequence).toBe(1);
      expect(await fixture.preparedStore.readPrepared()).toBeNull();
    } finally {
      fixture.close();
    }
  });

  it("recovers after archive ACK when anchor advancement was interrupted before append", async () => {
    const fixture = createFixture({ failThirdAnchorRead: true });
    try {
      await expect(
        fixture.worker.capture(
          request,
          "anchor-worker-archive-acked-anchor-pending",
        ),
      ).rejects.toThrow("synthetic anchor authority unavailable");
      expect(
        await fixture.ledger.get("anchor-worker-archive-acked-anchor-pending"),
      ).toMatchObject({ status: "stored" });
      expect((await fixture.archive.list()).length).toBe(1);
      expect(
        (await fixture.innerAnchorProvider.readLatest())?.anchorSequence,
      ).toBe(1);
      expect(await fixture.preparedStore.readPrepared()).toBeNull();

      fixture.expireLease(); // Simulate the crashed worker's lease expiring before reclaim.
      await fixture.worker.capture(
        request,
        "anchor-worker-archive-acked-anchor-pending",
      );
      expect(
        await fixture.ledger.get("anchor-worker-archive-acked-anchor-pending"),
      ).toMatchObject({ status: "audited" });
      expect(
        (await fixture.innerAnchorProvider.readLatest())?.anchorSequence,
      ).toBe(2);
      expect(fixture.getCaptureCount()).toBe(1);
    } finally {
      fixture.close();
    }
  });

  it("recovers an anchor commit whose response was lost by reusing exact prepared bytes", async () => {
    const fixture = createFixture({ loseSecondAnchorCommitResponse: true });
    try {
      await expect(
        fixture.worker.capture(request, "anchor-worker-anchor-response-lost"),
      ).rejects.toThrow("synthetic anchor commit response lost");
      expect(
        await fixture.ledger.get("anchor-worker-anchor-response-lost"),
      ).toMatchObject({ status: "stored" });
      const prepared = await fixture.preparedStore.readPrepared();
      expect(prepared?.canonicalStatement).toBeTruthy();
      const committed = await fixture.innerAnchorProvider.readLatest();
      expect(committed?.anchorSequence).toBe(2);
      expect(committed?.canonicalStatement).toBe(prepared?.canonicalStatement);

      fixture.expireLease(); // Simulate the crashed worker's lease expiring before reclaim.
      await fixture.worker.capture(
        request,
        "anchor-worker-anchor-response-lost",
      );
      expect(
        await fixture.ledger.get("anchor-worker-anchor-response-lost"),
      ).toMatchObject({ status: "audited" });
      expect(
        (await fixture.innerAnchorProvider.readLatest())?.canonicalStatement,
      ).toBe(prepared?.canonicalStatement);
      expect(
        (await fixture.innerAnchorProvider.readLatest())?.anchorSequence,
      ).toBe(2);
      expect(await fixture.preparedStore.readPrepared()).toBeNull();
      expect(fixture.getCaptureCount()).toBe(1);
    } finally {
      fixture.close();
    }
  }, 15_000);

  it("keeps the attempt stored when the anchor authority becomes unavailable before readback", async () => {
    const fixture = createFixture({ failThirdAnchorRead: true });
    try {
      await expect(
        fixture.worker.capture(request, "anchor-worker-anchor-outage"),
      ).rejects.toThrow("synthetic anchor authority unavailable");
      expect(
        await fixture.ledger.get("anchor-worker-anchor-outage"),
      ).toMatchObject({ status: "stored" });
      expect((await fixture.audit.verifyChain()).headSequence).toBe(1);
      expect((await fixture.archive.list()).length).toBe(1);
      expect(
        (await fixture.innerAnchorProvider.readLatest())?.anchorSequence,
      ).toBe(1);
    } finally {
      fixture.close();
    }
  }, 15_000);
});
