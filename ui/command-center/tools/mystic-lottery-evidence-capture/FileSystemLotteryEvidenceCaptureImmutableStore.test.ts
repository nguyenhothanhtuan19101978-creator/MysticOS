import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";

const directories: string[] = [];
const hosts: Array<
  ReturnType<typeof openLotteryEvidenceCaptureAttemptLedgerTestHost>
> = [];
async function createStore() {
  const directory = await mkdtemp(join(tmpdir(), "mystic-evidence-objects-"));
  directories.push(directory);
  const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
  hosts.push(host);
  return {
    directory,
    host,
    store: new FileSystemLotteryEvidenceCaptureImmutableStore(
      join(directory, "objects"),
      host.dependency,
    ),
  };
}

const bytes = new TextEncoder().encode("%PDF-1.7 immutable fixture");
const digest = createHash("sha256").update(bytes).digest("hex");
const key = "sha256/" + digest.slice(0, 2) + "/" + digest;
const contentHash = "sha256:" + digest;

afterEach(async () => {
  for (const host of hosts.splice(0)) host.close();
  for (const directory of directories.splice(0))
    await rm(directory, { recursive: true, force: true });
});

describe("FileSystemLotteryEvidenceCaptureImmutableStore", () => {
  it("requires a canonical coordinator dependency before accepting publication", () => {
    const directory = join(
      tmpdir(),
      "mystic-evidence-uncoordinated-" + Date.now(),
    );
    expect(
      () =>
        new FileSystemLotteryEvidenceCaptureImmutableStore(
          directory,
          undefined as never,
        ),
    ).toThrow("canonical quiescence coordinator dependency");
  });
  it("reports file sync and atomic publication without overstating directory or power-loss durability", async () => {
    const { store } = await createStore();
    const capabilities = store.getDurabilityCapabilities();

    expect(capabilities.fileContentSync).toBe("file-handle-sync");
    expect(capabilities.atomicNoOverwritePublication).toBe(
      "same-directory-hard-link",
    );
    expect(capabilities.directoryEntrySync).toBe("not-provided");
    expect(capabilities.hostPowerLossDurability).toBe("not-proven");
    expect(
      [
        "win32",
        "linux",
        "darwin",
        "freebsd",
        "openbsd",
        "sunos",
        "aix",
        "android",
        "cygwin",
        "netbsd",
        "haiku",
      ].includes(capabilities.platform),
    ).toBe(true);
  });

  it("writes exact bytes at the content-addressed key under the parent capture lease", async () => {
    const { directory, host, store } = await createStore();
    const result = await host.dependency.coordinator.runOperation(
      "lottery-worker.capture",
      () => store.putIfAbsent({ key, bytes, contentHash }),
    );
    expect(result.storageKey).toBe(key);
    expect(
      await readFile(join(directory, "objects", ...key.split("/"))),
    ).toEqual(Buffer.from(bytes));
    const objectStats = await (
      await import("node:fs/promises")
    ).stat(join(directory, "objects", ...key.split("/")));
    expect(objectStats.mode & 0o222).toBe(0);
  });

  it("treats an identical existing object as an idempotent retry", async () => {
    const { store } = await createStore();
    await store.putIfAbsent({ key, bytes, contentHash });
    await expect(
      store.putIfAbsent({ key, bytes: Uint8Array.from(bytes), contentHash }),
    ).resolves.toEqual({ storageKey: key });
  });

  it("atomically handles concurrent writers for the same content", async () => {
    const { store } = await createStore();
    const results = await Promise.all([
      store.putIfAbsent({ key, bytes, contentHash }),
      store.putIfAbsent({ key, bytes, contentHash }),
      store.putIfAbsent({ key, bytes, contentHash }),
    ]);
    expect(results).toEqual([
      { storageKey: key },
      { storageKey: key },
      { storageKey: key },
    ]);
  });

  it("lists only published canonical objects without modifying them", async () => {
    const { directory, store } = await createStore();
    await store.putIfAbsent({ key, bytes, contentHash });
    const before = await readFile(
      join(directory, "objects", ...key.split("/")),
    );
    await expect(store.listObjectKeys()).resolves.toEqual([key]);
    expect(
      await readFile(join(directory, "objects", ...key.split("/"))),
    ).toEqual(before);
  });

  it("returns an empty inventory when the object root does not exist", async () => {
    const directory = await mkdtemp(join(tmpdir(), "mystic-evidence-missing-"));
    directories.push(directory);
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    hosts.push(host);
    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(
      join(directory, "objects"),
      host.dependency,
    );
    await expect(store.listObjectKeys()).resolves.toEqual([]);
  });

  it("does not count an unpublished crash-left temporary file as a published object", async () => {
    const { directory, store } = await createStore();
    const shard = join(directory, "objects", "sha256", digest.slice(0, 2));
    await mkdir(shard, { recursive: true });
    await writeFile(
      join(shard, ".pending-123e4567-e89b-42d3-a456-426614174000"),
      "partial",
    );
    await expect(store.listObjectKeys()).resolves.toEqual([]);
  });

  it("fails closed when the inventory contains an unexpected entry", async () => {
    const { directory, store } = await createStore();
    await mkdir(join(directory, "objects"), { recursive: true });
    await mkdir(join(directory, "objects", "unexpected"));
    await expect(store.listObjectKeys()).rejects.toThrow(
      "unexpected root entry",
    );
  });

  it("verifies every published object's bytes against its content-addressed key", async () => {
    const { store } = await createStore();
    await store.putIfAbsent({ key, bytes, contentHash });
    const report = await store.verifyObjectIntegrity();
    expect(report.verifiedObjectKeys).toEqual([key]);
    expect(report.findings).toEqual([]);
    expect(Number.isFinite(Date.parse(report.scannedAt))).toBe(true);
  });

  it("reports tampered object bytes without changing or deleting the evidence", async () => {
    const { directory, store } = await createStore();
    await store.putIfAbsent({ key, bytes, contentHash });
    const objectPath = join(directory, "objects", ...key.split("/"));
    const { chmod } = await import("node:fs/promises");
    await chmod(objectPath, 0o600);
    await writeFile(objectPath, "tampered bytes");
    const before = await readFile(objectPath);

    const report = await store.verifyObjectIntegrity();

    expect(report.verifiedObjectKeys).toEqual([]);
    expect(report.findings).toEqual([
      {
        storageKey: key,
        status: "corrupt",
        expectedSha256: digest,
        actualSha256: createHash("sha256")
          .update("tampered bytes")
          .digest("hex"),
      },
    ]);
    expect(await readFile(objectPath)).toEqual(before);
  });

  it("rejects bytes whose digest does not match the declared key", async () => {
    const { store } = await createStore();
    await expect(
      store.putIfAbsent({
        key,
        bytes: new TextEncoder().encode("different bytes"),
        contentHash,
      }),
    ).rejects.toThrow("does not match its bytes and key");
  });

  it("rejects non-canonical or traversal object keys", async () => {
    const { store } = await createStore();
    await expect(
      store.putIfAbsent({ key: "../outside", bytes, contentHash }),
    ).rejects.toThrow("canonical SHA-256 content path");
  });

  it("rejects a pre-existing object whose bytes conflict with the content address", async () => {
    const { directory, store } = await createStore();
    const target = join(directory, "objects", ...key.split("/"));
    await mkdir(join(directory, "objects", "sha256", digest.slice(0, 2)), {
      recursive: true,
    });
    await writeFile(target, "tampered");
    await expect(
      store.putIfAbsent({ key, bytes, contentHash }),
    ).rejects.toThrow("Existing evidence object bytes conflict");
  });
});
