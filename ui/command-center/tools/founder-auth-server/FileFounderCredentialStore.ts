import {
  constants,
} from "node:fs";
import {
  lstat,
  mkdir,
  open,
  readFile,
  rename,
  unlink,
} from "node:fs/promises";
import {
  basename,
  dirname,
  isAbsolute,
  join,
} from "node:path";
import { randomBytes } from "node:crypto";
import {
  isSupportedFounderSecretVerifier,
} from "./FounderSecretVerifier";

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

    await mkdir(this.directoryPath, {
      recursive: true,
      mode: DIRECTORY_MODE,
    });
    await this.assertPrivateDirectory();

    let lockHandle;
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
        );
      }
      throw error;
    }

    const temporaryPath = join(
      this.directoryPath,
      `.${basename(this.filePath)}.${randomBytes(16).toString("hex")}.tmp`,
    );
    let temporaryHandle;
    let temporaryCreated = false;

    try {
      if (await pathExists(this.filePath)) {
        throw new Error(
          "Founder credential is already provisioned; replacement is disabled",
        );
      }

      temporaryHandle = await open(temporaryPath, "wx", FILE_MODE);
      temporaryCreated = true;
      await temporaryHandle.writeFile(
        `${JSON.stringify(record)}\n`,
        "utf8",
      );
      await temporaryHandle.sync();
      await temporaryHandle.close();
      temporaryHandle = undefined;

      await rename(temporaryPath, this.filePath);
      temporaryCreated = false;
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

  async load(): Promise<FounderCredentialRecord | null> {
    await this.assertPrivateDirectory();

    let fileInfo;
    try {
      fileInfo = await lstat(this.filePath);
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

    if (!fileInfo.isFile() || fileInfo.isSymbolicLink()) {
      throw new Error("Founder credential path must be a regular file");
    }
    this.assertPrivateMode(fileInfo.mode, "credential file");

    const raw = await readFile(this.filePath, "utf8");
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
    const directoryHandle = await open(
      this.directoryPath,
      constants.O_RDONLY,
    );
    try {
      await directoryHandle.sync();
    } finally {
      await directoryHandle.close();
    }
  }
}
