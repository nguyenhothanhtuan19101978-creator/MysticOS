import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  openLotteryEvidenceCaptureQuiescenceHost,
  type LotteryEvidenceCaptureQuiescenceHost,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { LotteryEvidenceCaptureRecoveryTargetPairFactory } from "./LotteryEvidenceCaptureRecoveryTargetPairFactory.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";

const roots: string[] = [];
const hosts: LotteryEvidenceCaptureQuiescenceHost[] = [];
const pairs: Array<{ close(): void }> = [];

afterEach(() => {
  vi.restoreAllMocks();
  for (const pair of pairs.splice(0).reverse()) {
    try {
      pair.close();
    } catch {
      /* preserve the test result */
    }
  }
  for (const host of hosts.splice(0).reverse()) {
    try {
      host.close();
    } catch {
      /* preserve the test result */
    }
  }
  for (const root of roots.splice(0)) {
    rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  }
});

function createHarness() {
  const root = mkdtempSync(join(tmpdir(), "mystic-recovery-factory-"));
  roots.push(root);
  const rootDirectory = join(root, "targets");
  const host = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(root, "quiescence.sqlite"),
  });
  hosts.push(host);
  const archiveTrustedKeys = {
    async resolve() {
      return null;
    },
  };
  const factory = new LotteryEvidenceCaptureRecoveryTargetPairFactory({
    rootDirectory,
    archiveTrustedKeys,
    dependency: host.dependency,
  });
  return { rootDirectory, host, factory };
}

describe("LotteryEvidenceCaptureRecoveryTargetPairFactory", () => {
  it("rejects missing or closed coordinator dependencies before touching the target root", () => {
    const root = mkdtempSync(
      join(tmpdir(), "mystic-recovery-factory-dependency-"),
    );
    roots.push(root);
    const rootDirectory = join(root, "targets");
    const archiveTrustedKeys = {
      async resolve() {
        return null;
      },
    };

    expect(
      () =>
        new LotteryEvidenceCaptureRecoveryTargetPairFactory({
          rootDirectory,
          archiveTrustedKeys,
          dependency: undefined as never,
        }),
    ).toThrow(/canonical quiescence coordinator dependency is required/i);
    expect(existsSync(rootDirectory)).toBe(false);

    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(root, "quiescence.sqlite"),
    });
    host.close();
    expect(
      () =>
        new LotteryEvidenceCaptureRecoveryTargetPairFactory({
          rootDirectory,
          archiveTrustedKeys,
          dependency: host.dependency,
        }),
    ).toThrow(/host is no longer registered/i);
    expect(existsSync(rootDirectory)).toBe(false);
  });

  it("creates a fresh target pair under one direct recovery.factory lease", async () => {
    const { rootDirectory, host, factory } = createHarness();
    const coordinator = host.dependency.coordinator;
    const runOperation = coordinator.runOperation.bind(coordinator);
    let observed: ReturnType<
      typeof coordinator.getCurrentOperationSnapshot
    > | null = null;

    const runOperationSpy = vi
      .spyOn(coordinator, "runOperation")
      .mockImplementation((operationKind, work) =>
        runOperation(operationKind, async () => {
          observed = coordinator.getCurrentOperationSnapshot();
          return await work();
        }),
      );

    const pair = await factory.create();
    pairs.push(pair);

    expect(runOperationSpy).toHaveBeenCalledWith(
      "recovery.factory",
      expect.any(Function),
    );
    expect(observed?.operationKind).toBe("recovery.factory");
    expect(observed?.participantIds).toEqual(
      expect.arrayContaining([
        "recovery.factory",
        "audit.bootstrap",
        "archive.bootstrap",
      ]),
    );
    expect(pair.state).toBe("ready");
    expect(existsSync(join(pair.directoryPath, "audit.sqlite"))).toBe(true);
    expect(existsSync(join(pair.directoryPath, "archive.sqlite"))).toBe(true);
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    expect(readdirSync(rootDirectory)).toHaveLength(1);
  });

  it("reuses a compatible parent recovery.factory lease for both adapter bootstraps", async () => {
    const { host, factory } = createHarness();
    const coordinator = host.dependency.coordinator;
    let pair: Awaited<ReturnType<typeof factory.create>> | undefined;

    await coordinator.runOperation("recovery.factory", async () => {
      const parent = coordinator.getCurrentOperationSnapshot();
      pair = await factory.create();
      const afterCreate = coordinator.getCurrentOperationSnapshot();

      expect(parent).not.toBeNull();
      expect(afterCreate?.leaseId).toBe(parent?.leaseId);
      expect(afterCreate?.operationKind).toBe("recovery.factory");
      expect(afterCreate?.participantIds).toEqual(
        expect.arrayContaining([
          "recovery.factory",
          "audit.bootstrap",
          "archive.bootstrap",
        ]),
      );
    });

    if (!pair) throw new Error("Recovery factory did not return a target pair");
    pairs.push(pair);
    expect(pair.state).toBe("ready");
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("holds the recovery.factory lease until both candidate adapters finish initialization and verification", async () => {
    const { host, factory } = createHarness();
    const coordinator = host.dependency.coordinator;
    const originalVerifyChain =
      SqliteLotteryEvidenceCaptureAuditSink.prototype.verifyChain;
    let signalVerificationStarted!: () => void;
    let releaseVerification!: () => void;
    const verificationStarted = new Promise<void>((resolve) => {
      signalVerificationStarted = resolve;
    });
    const verificationGate = new Promise<void>((resolve) => {
      releaseVerification = resolve;
    });

    vi.spyOn(
      SqliteLotteryEvidenceCaptureAuditSink.prototype,
      "verifyChain",
    ).mockImplementation(async function (
      this: SqliteLotteryEvidenceCaptureAuditSink,
    ) {
      signalVerificationStarted();
      await verificationGate;
      return originalVerifyChain.call(this);
    });

    const creation = factory.create();
    const pairCreationStarted = verificationStarted.then(() => undefined);
    await pairCreationStarted;
    const freeze = coordinator.beginFreeze();

    try {
      expect(coordinator.getStatus()).toMatchObject({
        mode: "FREEZING",
        activeLeaseCount: 1,
      });

      const pending = await coordinator.waitForDrain(freeze, 30, 1);
      expect(pending).toMatchObject({
        disposition: "drain-pending",
        activeLeaseCount: 1,
      });

      releaseVerification();
      const pair = await creation;
      pairs.push(pair);
      expect(pair.state).toBe("ready");

      const drained = await coordinator.waitForDrain(freeze, 1_000, 1);
      expect(drained.disposition).toBe("frozen");
      expect(coordinator.getStatus()).toMatchObject({
        mode: "FROZEN",
        activeLeaseCount: 0,
      });
    } finally {
      releaseVerification();
      coordinator.abortFreezeBeforeDiagnostic(
        freeze,
        "test_recovery_factory_drain",
      );
    }
  });

  it("rejects admission during FREEZING before creating the target root", async () => {
    const { rootDirectory, host, factory } = createHarness();
    const coordinator = host.dependency.coordinator;
    const freeze = coordinator.beginFreeze();

    try {
      await expect(factory.create()).rejects.toThrow(
        /rejects new operations while mode is FREEZING/i,
      );
    } finally {
      coordinator.abortFreezeBeforeDiagnostic(freeze, "test_abort");
    }

    expect(existsSync(rootDirectory)).toBe(false);
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("closes both initialized stores and preserves the candidate directory after validation failure", async () => {
    const { rootDirectory, host, factory } = createHarness();
    const auditClose = vi.spyOn(
      SqliteLotteryEvidenceCaptureAuditSink.prototype,
      "close",
    );
    const archiveClose = vi.spyOn(
      SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.prototype,
      "close",
    );
    vi.spyOn(
      SqliteLotteryEvidenceCaptureAuditSink.prototype,
      "verifyChain",
    ).mockRejectedValueOnce(
      new Error("synthetic fresh-target verification failure"),
    );

    await expect(factory.create()).rejects.toThrow(
      /allocation failed; preserve and do not reuse candidate directory/i,
    );

    const [candidateName] = readdirSync(rootDirectory);
    expect(candidateName).toMatch(/^recovery-candidate-/);
    expect(existsSync(join(rootDirectory, candidateName, "audit.sqlite"))).toBe(
      true,
    );
    expect(
      existsSync(join(rootDirectory, candidateName, "archive.sqlite")),
    ).toBe(true);
    expect(auditClose).toHaveBeenCalledTimes(1);
    expect(archiveClose).toHaveBeenCalledTimes(1);
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });
});
