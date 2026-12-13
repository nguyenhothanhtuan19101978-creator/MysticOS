import { DatabaseSync } from "node:sqlite";
import { existsSync, linkSync, mkdtempSync, rmSync } from "node:fs";
import { hostname, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  constructLotteryEvidenceCaptureProtectedAdapter,
  openLotteryEvidenceCaptureQuiescenceHost,
  type LotteryEvidenceCaptureQuiescenceBootstrapParticipantId,
  type LotteryEvidenceCaptureQuiescenceHost,
  type LotteryEvidenceCaptureQuiescenceHostOptions,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

type BootstrapParticipant =
  LotteryEvidenceCaptureQuiescenceBootstrapParticipantId;

const roots: string[] = [];
const hosts: LotteryEvidenceCaptureQuiescenceHost[] = [];

afterEach(() => {
  for (const host of hosts.splice(0).reverse()) {
    try {
      host.close();
    } catch {
      /* cleanup must not hide the assertion result */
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

function makeHost(): {
  root: string;
  host: LotteryEvidenceCaptureQuiescenceHost;
} {
  const root = mkdtempSync(join(tmpdir(), "mystic-quiescence-bootstrap-"));
  roots.push(root);
  const host = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(root, "control", "quiescence.sqlite"),
  });
  hosts.push(host);
  return { root, host };
}

describe("LotteryEvidenceCaptureQuiescenceBootstrap", () => {
  it("opens the coordinator before protected adapter construction", () => {
    const { root, host } = makeHost();
    const adapterPath = join(root, "audit.sqlite");
    expect(existsSync(adapterPath)).toBe(false);

    const constructed = constructLotteryEvidenceCaptureProtectedAdapter({
      dependency: host.dependency,
      participantId: "audit.bootstrap",
      construct: () => {
        const current =
          host.dependency.coordinator.getCurrentOperationSnapshot();
        expect(current).not.toBeNull();
        expect(current?.operationKind).toBe("direct:audit.bootstrap");
        expect(current?.participantIds).toEqual(["audit.bootstrap"]);
        expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(
          1,
        );

        const database = new DatabaseSync(adapterPath);
        try {
          database.exec(
            "CREATE TABLE bootstrap_probe (id INTEGER PRIMARY KEY)",
          );
        } finally {
          database.close();
        }
        return "constructed";
      },
    });

    expect(constructed).toBe("constructed");
    expect(existsSync(host.dependency.databasePath)).toBe(true);
    expect(existsSync(adapterPath)).toBe(true);
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("rejects missing or forged dependencies before construction", () => {
    const { root, host } = makeHost();
    const adapterPath = join(root, "must-not-open.sqlite");
    let invoked = false;
    const construct = () => {
      invoked = true;
      new DatabaseSync(adapterPath).close();
    };

    expect(() =>
      constructLotteryEvidenceCaptureProtectedAdapter({
        dependency: undefined,
        participantId: "audit.bootstrap",
        construct,
      }),
    ).toThrow(/canonical quiescence coordinator dependency is required/);

    const forged = {
      ...host.dependency,
      participantManifestDigest: "f".repeat(64),
    };
    expect(() =>
      constructLotteryEvidenceCaptureProtectedAdapter({
        dependency: forged,
        participantId: "audit.bootstrap",
        construct,
      }),
    ).toThrow(/not issued by the canonical host bootstrap/);

    expect(invoked).toBe(false);
    expect(existsSync(adapterPath)).toBe(false);
  });

  it("rejects construction after coordinator close", () => {
    const { root, host } = makeHost();
    const adapterPath = join(root, "closed-coordinator.sqlite");
    host.close();
    let invoked = false;

    expect(() =>
      constructLotteryEvidenceCaptureProtectedAdapter({
        dependency: host.dependency,
        participantId: "audit.bootstrap",
        construct: () => {
          invoked = true;
          new DatabaseSync(adapterPath).close();
        },
      }),
    ).toThrow(/Canonical quiescence coordinator host is no longer registered/);

    expect(invoked).toBe(false);
    expect(existsSync(adapterPath)).toBe(false);
  });

  it("rejects bootstrap while frozen before adapter I/O", async () => {
    const { root, host } = makeHost();
    const adapterPath = join(root, "frozen-bootstrap.sqlite");
    const attempt = host.dependency.coordinator.beginFreeze();
    const result = await host.dependency.coordinator.waitForDrain(
      attempt,
      100,
      1,
    );
    expect(result.disposition).toBe("frozen");

    expect(() =>
      constructLotteryEvidenceCaptureProtectedAdapter({
        dependency: host.dependency,
        participantId: "audit.bootstrap",
        construct: () => new DatabaseSync(adapterPath).close(),
      }),
    ).toThrow(/rejects new operations while mode is FROZEN/);
    expect(existsSync(adapterPath)).toBe(false);
  });

  it("reuses the parent operation lease for nested bootstrap", async () => {
    const { host } = makeHost();
    let parentLeaseId: string | null = null;
    let bootstrapLeaseId: string | null = null;

    await host.dependency.coordinator.runOperation(
      "recovery.orchestrator",
      async () => {
        parentLeaseId =
          host.dependency.coordinator.getCurrentOperationSnapshot()?.leaseId ??
          null;
        constructLotteryEvidenceCaptureProtectedAdapter({
          dependency: host.dependency,
          participantId: "audit.bootstrap",
          construct: () => {
            bootstrapLeaseId =
              host.dependency.coordinator.getCurrentOperationSnapshot()
                ?.leaseId ?? null;
            return undefined;
          },
        });
      },
    );

    expect(parentLeaseId).not.toBeNull();
    expect(bootstrapLeaseId).toBe(parentLeaseId);
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("rejects an undeclared bootstrap participant before construction", () => {
    const { root, host } = makeHost();
    const adapterPath = join(root, "undeclared-bootstrap.sqlite");
    let invoked = false;

    expect(() =>
      constructLotteryEvidenceCaptureProtectedAdapter({
        dependency: host.dependency,
        participantId:
          "capture.worker.direct" as unknown as BootstrapParticipant,
        construct: () => {
          invoked = true;
          return new DatabaseSync(adapterPath).close();
        },
      }),
    ).toThrow(
      "Protected adapter construction requires a declared bootstrap participant",
    );

    expect(invoked).toBe(false);
    expect(existsSync(adapterPath)).toBe(false);
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("supports all declared synchronous bootstrap participants", () => {
    const { host } = makeHost();
    const participants: readonly BootstrapParticipant[] = [
      "attempt.bootstrap",
      "audit.bootstrap",
      "archive.bootstrap",
      "activation.bootstrap",
      "registry.bootstrap",
      "anchor.prepared.bootstrap",
    ];

    for (const participantId of participants) {
      expect(
        constructLotteryEvidenceCaptureProtectedAdapter({
          dependency: host.dependency,
          participantId,
          construct: () => participantId,
        }),
      ).toBe(participantId);
    }
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("rejects mixed coordinator instances with the same code manifest", () => {
    const first = makeHost();
    const second = makeHost();

    expect(first.host.dependency.participantManifestDigest).toBe(
      second.host.dependency.participantManifestDigest,
    );
    expect(() =>
      assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
        first.host.dependency,
        second.host.dependency,
      ]),
    ).toThrow(/share one canonical quiescence coordinator/);
  });

  it("rejects duplicate hosts for the same canonical database path", () => {
    const { root, host } = makeHost();
    const equivalentPath = join(root, ".", "control", "quiescence.sqlite");

    expect(() =>
      openLotteryEvidenceCaptureQuiescenceHost({
        databasePath: equivalentPath,
        busyTimeoutMs: 0,
      }),
    ).toThrow(/already open for this database path/);

    expect(host.dependency.coordinator.getStatus().mode).toBe("OPEN");

    host.close();
    const reopened = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: host.dependency.databasePath,
    });
    hosts.push(reopened);
    expect(reopened.dependency.databasePath).toBe(host.dependency.databasePath);
  });

  it("rejects duplicate hosts opened through a hard-link alias", () => {
    const { root, host } = makeHost();
    const hardLinkPath = join(root, "control", "quiescence-hardlink.sqlite");
    linkSync(host.dependency.databasePath, hardLinkPath);

    expect(() =>
      openLotteryEvidenceCaptureQuiescenceHost({
        databasePath: hardLinkPath,
      }),
    ).toThrow(/already open for this database path/);

    expect(host.dependency.coordinator.getStatus().mode).toBe("OPEN");
  });

  it("retains path ownership when close is blocked", async () => {
    const { host } = makeHost();

    await host.dependency.coordinator.runOperation(
      "xosomb.capture",
      async () => {
        expect(() => host.close()).toThrow(
          /cannot close while local operation scopes are active/i,
        );
        expect(() =>
          openLotteryEvidenceCaptureQuiescenceHost({
            databasePath: host.dependency.databasePath,
          }),
        ).toThrow(/already open for this database path/);
      },
    );

    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    host.close();

    const reopened = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: host.dependency.databasePath,
    });
    hosts.push(reopened);
  });

  it("ignores caller overrides for process identity and time", async () => {
    const root = mkdtempSync(join(tmpdir(), "mystic-quiescence-identity-"));
    roots.push(root);
    const untrustedOptions = {
      databasePath: join(root, "quiescence.sqlite"),
      hostId: "forged-host",
      processId: 1,
      now: () => new Date("2000-01-01T00:00:00.000Z"),
    };
    const hostOptions: LotteryEvidenceCaptureQuiescenceHostOptions =
      untrustedOptions;
    const host = openLotteryEvidenceCaptureQuiescenceHost(hostOptions);
    hosts.push(host);

    const lease = await host.dependency.coordinator.runOperation(
      "xosomb.capture",
      () => host.dependency.coordinator.listActiveLeases()[0],
    );
    if (!lease) throw new Error("Synthetic operation lease was not recorded");

    expect(lease.ownerHost).toBe(hostname());
    expect(lease.ownerPid).toBe(process.pid);
    expect(Date.parse(lease.acquiredAt)).toBeGreaterThan(
      Date.parse("2000-01-01T00:00:00.000Z"),
    );
  });

  it("rejects empty or forged dependency graphs", () => {
    const { host } = makeHost();
    expect(() =>
      assertLotteryEvidenceCaptureQuiescenceDependencyGraph([]),
    ).toThrow(/must contain at least one component/);
    expect(() =>
      assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
        host.dependency,
        { ...host.dependency, participantManifestDigest: "e".repeat(64) },
      ]),
    ).toThrow(/not issued by the canonical host bootstrap/);
  });

  it("rejects in-memory coordinator paths", () => {
    expect(() =>
      openLotteryEvidenceCaptureQuiescenceHost({
        databasePath: ":memory:",
      }),
    ).toThrow(/requires a persistent SQLite path/);
  });
});
