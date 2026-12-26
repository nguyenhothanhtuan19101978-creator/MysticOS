import { mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  openLotteryEvidenceCaptureProductionHost,
  parseLotteryEvidenceCaptureProductionConfig,
  resolveLotteryEvidenceCaptureProductionConfig,
  type LotteryEvidenceCaptureProductionConfig,
} from "./LotteryEvidenceCaptureProductionHost.js";

const PUBLICATION_PIPE_PATH = String.raw`\\.\pipe\MysticOS.LotteryEvidenceCapture.Publication.v1.0123456789abcdef`;

const temporaryDirectories: string[] = [];

async function createConfig(): Promise<LotteryEvidenceCaptureProductionConfig> {
  const dataRoot = await mkdtemp(join(tmpdir(), "mysticos-capture-host-"));
  temporaryDirectories.push(dataRoot);
  for (const directory of ["control", "state", "audit", "objects"]) {
    await mkdir(join(dataRoot, directory));
  }
  return {
    schemaVersion: 1,
    dataRoot,
    paths: {
      coordinatorDatabase: "control/quiescence.sqlite",
      attemptLedgerDatabase: "state/attempts.sqlite",
      auditDatabase: "audit/events.sqlite",
      objectStoreDirectory: "objects",
    },
    limits: {
      maxResponseBytes: 1024 * 1024,
      timeoutMs: 15_000,
      leaseDurationMs: 20_000,
    },
    identity: {
      workerVersion: "test-worker-v1",
      policyVersion: "test-policy-v1",
    },
  };
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) =>
        rm(directory, { recursive: true, force: true, maxRetries: 3 }),
      ),
  );
});

describe("LotteryEvidenceCaptureProductionHost", () => {
  it("composes Lottery and XOSOMB Workers over one canonical coordinator", async () => {
    const config = await createConfig();
    const resolved = resolveLotteryEvidenceCaptureProductionConfig(config);
    expect(resolved.dataRoot).toBe(config.dataRoot);
    expect(resolved.coordinatorDatabase).toContain("quiescence.sqlite");

    const host = openLotteryEvidenceCaptureProductionHost(config, {
      objectPublicationPipePath: PUBLICATION_PIPE_PATH,
    });
    try {
      expect(host.getStatus().mode).toBe("OPEN");
      expect(host.getStatus().activeLeaseCount).toBe(0);
      expect(host.getStorageCapabilities()).toMatchObject({
        fileContentSync: "file-handle-sync",
        atomicNoOverwritePublication: "same-directory-no-overwrite-rename",
        directoryEntrySync: "not-provided",
        hostPowerLossDurability: "not-proven",
      });

      await expect(
        host.captureLotteryEvidence({}, "test-lottery"),
      ).rejects.toThrow("Invalid evidence capture request");
      await expect(
        host.executeXosombCapture(
          {
            request: { requestedAt: "2026-12-24T09:00:00+07:00" },
            authorization: {},
            sourceRegistryEntries: [],
            sourceEvidenceRecords: [],
            asOfDate: "not-a-date",
          },
          "test-xosomb",
        ),
      ).rejects.toThrow("trusted current date");

      expect(host.getStatus().activeLeaseCount).toBe(0);
    } finally {
      await host.close();
      await host.close();
    }
  });

  it("rejects path traversal and absolute Data Root-relative paths", async () => {
    const config = await createConfig();
    expect(() =>
      parseLotteryEvidenceCaptureProductionConfig({
        ...config,
        paths: {
          ...config.paths,
          auditDatabase: "../outside/audit.sqlite",
        },
      }),
    ).toThrow(
      "auditDatabase must not contain absolute, dot or traversal path segments",
    );

    expect(() =>
      parseLotteryEvidenceCaptureProductionConfig({
        ...config,
        paths: {
          ...config.paths,
          auditDatabase: join(config.dataRoot, "audit", "events.sqlite"),
        },
      }),
    ).toThrow("auditDatabase must be a non-empty relative path");

    expect(() =>
      parseLotteryEvidenceCaptureProductionConfig({
        ...config,
        paths: {
          ...config.paths,
          auditDatabase: "audit/../audit/events.sqlite",
        },
      }),
    ).toThrow(
      "auditDatabase must not contain absolute, dot or traversal path segments",
    );

    expect(() =>
      parseLotteryEvidenceCaptureProductionConfig({
        ...config,
        dataRoot: "relative-data-root",
      }),
    ).toThrow("Production config schema is invalid or unsupported");
  });

  it("rejects unknown configuration fields and unsafe lease timing", async () => {
    const config = await createConfig();
    expect(() =>
      parseLotteryEvidenceCaptureProductionConfig({
        ...config,
        enabled: true,
      }),
    ).toThrow("Production config schema is invalid or unsupported");

    expect(() =>
      parseLotteryEvidenceCaptureProductionConfig({
        ...config,
        limits: {
          ...config.limits,
          leaseDurationMs: config.limits.timeoutMs,
        },
      }),
    ).toThrow("leaseDurationMs must be greater than timeoutMs");
  });

  it("requires all Data Root subdirectories to be pre-provisioned", async () => {
    const config = await createConfig();
    await rm(join(config.dataRoot, "audit"), { recursive: true, force: true });
    expect(() => resolveLotteryEvidenceCaptureProductionConfig(config)).toThrow(
      "auditDatabase parent directories must already exist",
    );
  });
});
