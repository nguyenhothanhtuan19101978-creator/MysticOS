import { createHash, randomUUID } from "node:crypto";
import { link, lstat, mkdir, open, readFile, readdir, unlink } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import type { LotteryEvidenceCaptureImmutableStore } from "./LotteryEvidenceCaptureWorker.js";
import { assertLotteryEvidenceCaptureQuiescenceDependencyGraph, type LotteryEvidenceCaptureQuiescenceCoordinatorDependency } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import type { LotteryEvidenceCaptureQuiescenceCoordinator } from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";

const CONTENT_KEY_PATTERN = /^sha256\/([a-f0-9]{2})\/([a-f0-9]{64})$/;

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function isNodeError(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error &&
    (error as NodeJS.ErrnoException).code === code;
}

/**
 * Content-addressed immutable store for a single host's persistent filesystem.
 *
 * Objects are written to a unique same-directory temporary file, fsynced, and
 * atomically published with a hard link (which never replaces an existing key).
 * The configured root and its parent directories must be controlled by the
 * service account; the target filesystem must support atomic hard links.
 */
export interface FileSystemLotteryEvidenceCaptureDurabilityCapabilities {
  readonly platform: NodeJS.Platform;
  readonly fileContentSync: "file-handle-sync";
  readonly atomicNoOverwritePublication: "same-directory-hard-link";
  readonly directoryEntrySync: "not-provided";
  readonly hostPowerLossDurability: "not-proven";
}

export class FileSystemLotteryEvidenceCaptureImmutableStore implements LotteryEvidenceCaptureImmutableStore {
  private readonly rootDirectory: string;
  private readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinator;

  constructor(rootDirectory: string, dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency) {
    if (!rootDirectory.trim()) throw new Error("Evidence object store root directory is required");
    this.coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([dependency]).coordinator;
    this.rootDirectory = resolve(rootDirectory);
  }

  /**
   * Reports the durability guarantees this adapter actually implements.
   *
   * In particular, file-handle sync plus an atomic hard link is not a
   * directory-entry durability guarantee. The current Node adapter does not
   * provide a Windows directory-metadata flush implementation.
   */
  getDurabilityCapabilities(): FileSystemLotteryEvidenceCaptureDurabilityCapabilities {
    return Object.freeze({
      platform: process.platform,
      fileContentSync: "file-handle-sync",
      atomicNoOverwritePublication: "same-directory-hard-link",
      directoryEntrySync: "not-provided",
      hostPowerLossDurability: "not-proven",
    });
  }

  async putIfAbsent(input: {
    readonly key: string;
    readonly bytes: Uint8Array;
    readonly contentHash: string;
  }): Promise<{ readonly storageKey: string }> {
    return this.coordinator.runParticipant("object.publish", async () => {
    // ArrayBuffer.isView works across VM realms; instanceof Uint8Array does not.
    if (!ArrayBuffer.isView(input.bytes) || input.bytes.BYTES_PER_ELEMENT !== 1 || input.bytes.byteLength < 1) {
      throw new Error("Evidence object bytes must be a non-empty byte array");
    }
    const bytes = Buffer.from(input.bytes);
    const match = CONTENT_KEY_PATTERN.exec(input.key);
    if (!match || match[1] !== match[2].slice(0, 2)) {
      throw new Error("Evidence object key must be a canonical SHA-256 content path");
    }
    const digest = sha256(bytes);
    if (input.contentHash !== "sha256:" + digest || match[2] !== digest) {
      throw new Error("Evidence object content hash does not match its bytes and key");
    }

    await mkdir(this.rootDirectory, { recursive: true });
    const rootStat = await lstat(this.rootDirectory);
    if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) {
      throw new Error("Evidence object store root must be a real directory, not a symbolic link");
    }

    const hashDirectory = join(this.rootDirectory, "sha256");
    await mkdir(hashDirectory, { recursive: true });
    const hashDirectoryStat = await lstat(hashDirectory);
    if (!hashDirectoryStat.isDirectory() || hashDirectoryStat.isSymbolicLink()) {
      throw new Error("Evidence object hash directory must be a real directory, not a symbolic link");
    }
    const targetPath = join(hashDirectory, digest.slice(0, 2), digest);
    const targetDirectory = dirname(targetPath);
    await mkdir(targetDirectory, { recursive: true });
    const directoryStat = await lstat(targetDirectory);
    if (!directoryStat.isDirectory() || directoryStat.isSymbolicLink()) {
      throw new Error("Evidence object shard path must be a real directory, not a symbolic link");
    }

    try {
      await this.verifyExistingObject(targetPath, bytes, digest);
      return { storageKey: input.key };
    } catch (error) {
      if (!isNodeError(error, "ENOENT")) throw error;
    }

    const temporaryPath = join(targetDirectory, ".pending-" + randomUUID());
    let handle: Awaited<ReturnType<typeof open>> | undefined;
    try {
      handle = await open(temporaryPath, "wx", 0o600);
      await handle.writeFile(bytes);
      // Publish the object without write permission to reduce accidental mutation.
      // The service account and object-root ACL remain the ultimate trust boundary.
      await handle.chmod(0o400);
      await handle.sync();
      await handle.close();
      handle = undefined;

      try {
        await link(temporaryPath, targetPath);
      } catch (error) {
        if (!isNodeError(error, "EEXIST")) throw error;
        await this.verifyExistingObject(targetPath, input.bytes, digest);
      }
      return { storageKey: input.key };
    } finally {
      if (handle) await handle.close().catch(() => undefined);
      await unlink(temporaryPath).catch(error => {
        if (!isNodeError(error, "ENOENT")) throw error;
      });
    }
    });
  }


  /**
   * Read-only inventory of published content-addressed objects.
   * Unexpected entries, symlinks and malformed shards fail closed.
   */
  async listObjectKeys(): Promise<readonly string[]> {
    let rootEntries;
    try {
      const rootStat = await lstat(this.rootDirectory);
      if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) {
        throw new Error("Evidence object store root must be a real directory, not a symbolic link");
      }
      rootEntries = await readdir(this.rootDirectory, { withFileTypes: true });
    } catch (error) {
      if (isNodeError(error, "ENOENT")) return [];
      throw error;
    }

    const unexpectedRootEntries = rootEntries.filter(entry => entry.name !== "sha256");
    if (unexpectedRootEntries.length) {
      throw new Error("Evidence object store contains an unexpected root entry");
    }
    if (!rootEntries.some(entry => entry.name === "sha256")) return [];

    const hashDirectory = join(this.rootDirectory, "sha256");
    const hashStat = await lstat(hashDirectory);
    if (!hashStat.isDirectory() || hashStat.isSymbolicLink()) {
      throw new Error("Evidence object hash directory must be a real directory, not a symbolic link");
    }

    const shards = await readdir(hashDirectory, { withFileTypes: true });
    const keys: string[] = [];
    for (const shard of shards) {
      if (!/^[a-f0-9]{2}$/.test(shard.name) || !shard.isDirectory() || shard.isSymbolicLink()) {
        throw new Error("Evidence object store contains an invalid or symbolic shard entry");
      }
      const shardPath = join(hashDirectory, shard.name);
      const files = await readdir(shardPath, { withFileTypes: true });
      for (const file of files) {
        if (file.name.startsWith(".pending-")) {
          if (!/^\.pending-[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(file.name) ||
              !file.isFile() || file.isSymbolicLink()) {
            throw new Error("Evidence object store contains an invalid pending artifact");
          }
          // A crash before atomic publication can leave a temporary file.
          // It is not a published content-addressed object and is never deleted here.
          continue;
        }
        if (!/^[a-f0-9]{64}$/.test(file.name) || !file.isFile() || file.isSymbolicLink() ||
            file.name.slice(0, 2) !== shard.name) {
          throw new Error("Evidence object store contains an invalid or symbolic object entry");
        }
        const objectPath = join(shardPath, file.name);
        const objectStat = await lstat(objectPath);
        if (!objectStat.isFile() || objectStat.isSymbolicLink()) {
          throw new Error("Evidence object entry is not a regular file");
        }
        keys.push("sha256/" + shard.name + "/" + file.name);
      }
    }
    return keys.sort();
  }

  /**
   * Read-only byte-integrity scan of every published object.
   * Inventory shape/symlink violations still fail closed via listObjectKeys().
   * Per-object read/hash failures are returned as findings; nothing is repaired or deleted.
   */
  async verifyObjectIntegrity(): Promise<{
    readonly scannedAt: string;
    readonly verifiedObjectKeys: readonly string[];
    readonly findings: readonly {
      readonly storageKey: string;
      readonly status: "corrupt" | "unreadable";
      readonly expectedSha256: string;
      readonly actualSha256?: string;
      readonly error?: string;
    }[];
  }> {
    const scannedAt = new Date().toISOString();
    const keys = await this.listObjectKeys();
    const verifiedObjectKeys: string[] = [];
    const findings: Array<{
      storageKey: string;
      status: "corrupt" | "unreadable";
      expectedSha256: string;
      actualSha256?: string;
      error?: string;
    }> = [];

    for (const storageKey of keys) {
      const match = CONTENT_KEY_PATTERN.exec(storageKey);
      if (!match) throw new Error("Object inventory returned a non-canonical storage key");
      const objectPath = join(this.rootDirectory, ...storageKey.split("/"));
      try {
        const info = await lstat(objectPath);
        if (!info.isFile() || info.isSymbolicLink()) {
          findings.push({
            storageKey,
            status: "unreadable",
            expectedSha256: match[2],
            error: "Object is not a regular file",
          });
          continue;
        }
        const bytes = await readFile(objectPath);
        const actualSha256 = sha256(bytes);
        if (actualSha256 !== match[2]) {
          findings.push({
            storageKey,
            status: "corrupt",
            expectedSha256: match[2],
            actualSha256,
          });
          continue;
        }
        verifiedObjectKeys.push(storageKey);
      } catch (error) {
        findings.push({
          storageKey,
          status: "unreadable",
          expectedSha256: match[2],
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    return {
      scannedAt,
      verifiedObjectKeys,
      findings,
    };
  }

  private async verifyExistingObject(targetPath: string, expectedBytes: Uint8Array, expectedDigest: string): Promise<void> {
    const info = await lstat(targetPath);
    if (!info.isFile() || info.isSymbolicLink()) {
      throw new Error("Existing evidence object is not a regular immutable file");
    }
    const existing = await readFile(targetPath);
    if (sha256(existing) !== expectedDigest || !existing.equals(Buffer.from(expectedBytes))) {
      throw new Error("Existing evidence object bytes conflict with the requested content hash");
    }
  }
}
