import { constants } from "node:fs";
import { lstat, link, mkdir, open, unlink } from "node:fs/promises";
import { basename, dirname, isAbsolute, join } from "node:path";
import { randomBytes } from "node:crypto";
import type { FileHandle } from "node:fs/promises";
import { isSupportedFounderSecretVerifier } from "./FounderSecretVerifier.js";

const SCHEMA_VERSION = 1;
const DIRECTORY_MODE = 0o700;
const FILE_MODE = 0o600;

export interface FounderCredentialRecord {
  schemaVersion: 1;
  founderId: string;
  verifier: string;
  deviceFingerprint: string;
  createdAt: number;
}

export interface FileFounderCredentialStoreOptions {
  /** Absolute path to the private credential JSON file. */
  filePath: string;
}

function isRecord(value: unknown): value is FounderCredentialRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const expectedKeys = [
    "createdAt",
    "deviceFingerprint",
    "founderId",
    "schemaVersion",
    "verifier",
  ];

  return (
    keys.length === expectedKeys.length &&
    keys.every((key, index) => key === expectedKeys[index]) &&
    record.schemaVersion === SCHEMA_VERSION &&
    typeof record.founderId === "string" &&
    record.founderId.length > 0 &&
    record.founderId.length <= 128 &&
    record.founderId.trim() === record.founderId &&
    typeof record.verifier === "string" &&
    isSupportedFounderSecretVerifier(record.verifier) &&
    typeof record.deviceFingerprint === "string" &&
    record.deviceFingerprint.length > 0 &&
    record.deviceFingerprint.length <= 256 &&
    record.deviceFingerprint.trim() === record.deviceFingerprint &&
    typeof record.createdAt === "number" &&
    Number.isFinite(record.createdAt) &&
    record.createdAt > 0
  );
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return false;
    }
    throw error;
  }
}

/**
 * Single-host, fail-closed credential persistence.
 *
 * Provisioning is create-once: an existing record is never overwritten.
 * The lock is exclusive and deliberately has no stale-lock auto-recovery.
 * A process crash may therefore require an operator to inspect and remove a
 * stale lock after verifying that no writer is still active.
 *
 * Keep this module in tools/founder-auth-server. It must never be imported by
 * browser code. The caller remains responsible for trusted provisioning
 * authorization and for supplying a verifier created by hashFounderSecret().
 */
export class FileFounderCredentialStore {
  private readonly filePath: string;
  private readonly directoryPath: string;
  private readonly lockPath: string;

  constructor(options: FileFounderCredentialStoreOptions) {
    if (
      typeof options.filePath !== "string" ||
      !isAbsolute(options.filePath) ||
      basename(options.filePath) === "." ||
      basename(options.filePath) === ".."
    ) {
      throw new Error("Founder credential file path must be absolute");
    }

    this.filePath = options.filePath;
    this.directoryPath = dirname(options.filePath);
    this.lockPath = `${options.filePath}.lock`;
  }

  async provision(record: FounderCredentialRecord): Promise<void> {
    if (!isRecord(record)) {
      throw new Error("Invalid Founder credential record");
    }
    // Snapshot caller-owned data before the first await to prevent mutation
    // while provisioning waits for the filesystem lock.
    const serializedRecord = `${JSON.stringify(record)}\n`;

    await mkdir(this.directoryPath, {
      recursive: true,
      mode: DIRECTORY_MODE,
    });
    await this.assertPrivateDirectory();

    let lockHandle: FileHandle;
    try {
      lockHandle = await open(this.lockPath, "wx", FILE_MODE);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "EEXIST"
      ) {
        throw new Error(
          "Founder credential store is locked; inspect the lock before recovery",
          { cause: error },
        );
      }
      throw error;
    }

    const temporaryPath = join(
      this.directoryPath,
      `.${basename(this.filePath)}.${randomBytes(16).toString("hex")}.tmp`,
    );
    let temporaryHandle: FileHandle | undefined;
    let temporaryCreated = false;

    try {
      if (await pathExists(this.filePath)) {
        throw new Error(
          "Founder credential is already provisioned; replacement is disabled",
        );
      }

      temporaryHandle = await open(temporaryPath, "wx", FILE_MODE);
      temporaryCreated = true;
      await temporaryHandle.writeFile(serializedRecord, "utf8");
      await temporaryHandle.sync();
      await temporaryHandle.close();
      temporaryHandle = undefined;

      // link() is atomic and fails with EEXIST instead of replacing a record
      // created by a non-cooperating process after the earlier existence check.
      await link(temporaryPath, this.filePath);
      temporaryCreated = false;
      await unlink(temporaryPath).catch(() => undefined);
      await this.syncDirectory();
    } finally {
      if (temporaryHandle) {
        await temporaryHandle.close().catch(() => undefined);
      }
      if (temporaryCreated) {
        await unlink(temporaryPath).catch(() => undefined);
      }
      await lockHandle.close().catch(() => undefined);
      await unlink(this.lockPath).catch(() => undefined);
    }
  }

  /**
   * Checks only filesystem metadata. This deliberately does not read or parse
   * the credential file, so startup readiness never loads production secrets.
   */
  async isProvisioned(): Promise<boolean> {
    if (!(await pathExists(this.directoryPath))) return false;
    await this.assertPrivateDirectory();
    let info;
    try {
      info = await lstat(this.filePath);
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
        return false;
      }
      throw error;
    }
    if (!info.isFile() || info.isSymbolicLink()) {
      throw new Error("Founder credential path must be a regular file");
    }
    this.assertPrivateMode(info.mode, "credential file");
    if (info.size > 16 * 1024) {
      throw new Error("Founder credential record exceeds the size limit");
    }
    return true;
  }

  async load(): Promise<FounderCredentialRecord | null> {
    if (!(await pathExists(this.directoryPath))) {
      return null;
    }
    await this.assertPrivateDirectory();

    let credentialHandle: FileHandle;
    try {
      const noFollow = constants.O_NOFOLLOW ?? 0;
      credentialHandle = await open(
        this.filePath,
        constants.O_RDONLY | noFollow,
      );
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return null;
      }
      throw error;
    }

    try {
      const fileInfo = await credentialHandle.stat();
      if (!fileInfo.isFile()) {
        throw new Error("Founder credential path must be a regular file");
      }
      this.assertPrivateMode(fileInfo.mode, "credential file");
      if (fileInfo.size > 16 * 1024) {
        throw new Error("Founder credential record exceeds the size limit");
      }

      const raw = await credentialHandle.readFile("utf8");
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error("Founder credential record is malformed");
      }

      if (!isRecord(parsed)) {
        throw new Error("Founder credential record failed schema validation");
      }

      return { ...parsed };
    } finally {
      await credentialHandle.close();
    }
  }

  private async assertPrivateDirectory(): Promise<void> {
    const info = await lstat(this.directoryPath);
    if (!info.isDirectory() || info.isSymbolicLink()) {
      throw new Error("Founder credential directory must not be a symlink");
    }
    this.assertPrivateMode(info.mode, "credential directory");
  }

  private assertPrivateMode(mode: number, label: string): void {
    // Windows does not expose POSIX permission semantics through mode bits.
    if (process.platform !== "win32" && (mode & 0o077) !== 0) {
      throw new Error(`Founder ${label} permissions must be private`);
    }
  }

  private async syncDirectory(): Promise<void> {
    if (process.platform === "win32") {
      return;
    }
    const directoryHandle = await open(this.directoryPath, constants.O_RDONLY);
    try {
      await directoryHandle.sync();
    } finally {
      await directoryHandle.close();
    }
  }
}
