import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { chmod, mkdir, open, readFile, rename, rm, stat } from "node:fs/promises";
import { join } from "node:path";

import type { BrowserRealityProofArtifact } from "../../evidence/artifact/BrowserRealityProofArtifactContract.js";
import {
  CouncilRealityInspectionIdempotencyError,
} from "./CouncilRealityInspectionIdempotencyStore.js";
import type {
  CouncilRealityInspectionIdempotencyStore,
  CouncilRealityInspectionOperationStatus,
} from "./CouncilRealityInspectionIdempotencyStore.js";

export { CouncilRealityInspectionIdempotencyError };
export type { CouncilRealityInspectionIdempotencyStore };

interface CouncilRealityInspectionStoredRecord {
  readonly schemaVersion: 1;
  readonly operationId: string;
  readonly status: "IN_PROGRESS" | "COMPLETED";
  readonly createdAt: string;
  readonly completedAt?: string;
  readonly artifact?: BrowserRealityProofArtifact;
}

interface EncryptedEnvelope {
  readonly schemaVersion: 1;
  readonly operationId: string;
  readonly algorithm: "aes-256-gcm";
  readonly iv: string;
  readonly authTag: string;
  readonly ciphertext: string;
}

/**
 * Process-restart durable, single-host idempotency store.
 *
 * Full artifact payloads contain URL/title/visible text, so records are
 * AES-256-GCM encrypted at rest. The encryption key is supplied out-of-band
 * and is never written to this directory. An IN_PROGRESS record is never
 * automatically reclaimed: after a crash its effect outcome is unknowable,
 * so retries fail closed rather than capturing a second artifact.
 */
export class CouncilRealityInspectionFileIdempotencyStore implements CouncilRealityInspectionIdempotencyStore {
  private readonly directory: string;
  private readonly key: Buffer;

  constructor(options: { directory: string; encryptionKeyHex: string }) {
    if (!options.directory.trim()) {
      throw new Error("Reality Inspection idempotency directory is required.");
    }
    if (!/^[a-f0-9]{64}$/.test(options.encryptionKeyHex)) {
      throw new Error("Reality Inspection idempotency encryption key must be 32-byte lowercase hex.");
    }
    this.directory = options.directory;
    this.key = Buffer.from(options.encryptionKeyHex, "hex");
  }

  async execute(
    operationId: string,
    produce: () => Promise<BrowserRealityProofArtifact>,
  ): Promise<{ artifact: BrowserRealityProofArtifact; replayed: boolean }> {
    if (!/^[a-f0-9]{64}$/.test(operationId)) {
      throw new Error("Reality Inspection operation identity must be a SHA-256 hex digest.");
    }

    await this.ensureDirectory();
    const recordPath = join(this.directory, `${operationId}.json`);
    const reservation: CouncilRealityInspectionStoredRecord = {
      schemaVersion: 1,
      operationId,
      status: "IN_PROGRESS",
      createdAt: new Date().toISOString(),
    };

    try {
      await this.createExclusive(recordPath, reservation);
    } catch (error) {
      if (!this.isCode(error, "EEXIST")) {
        throw this.storeError("Unable to reserve Reality Inspection operation.", error);
      }

      const existing = await this.readRecord(recordPath, operationId);
      if (existing.status === "COMPLETED" && existing.artifact) {
        return { artifact: existing.artifact, replayed: true };
      }

      throw new CouncilRealityInspectionIdempotencyError(
        "COUNCIL_REALITY_OPERATION_OUTCOME_UNKNOWN",
        "A prior Reality Inspection attempt is still in progress or ended before its result was committed. Automatic recapture is forbidden.",
      );
    }

    // Do not remove the reservation if production fails. The capture may
    // have had an effect before the failure became observable.
    const artifact = await produce();
    if (!this.isArtifact(artifact)) {
      throw new Error("Reality Inspection producer returned an invalid artifact; reservation remains fail-closed.");
    }
    const completed: CouncilRealityInspectionStoredRecord = {
      schemaVersion: 1,
      operationId,
      status: "COMPLETED",
      createdAt: reservation.createdAt,
      completedAt: new Date().toISOString(),
      artifact,
    };

    await this.replaceAtomically(recordPath, completed);
    return { artifact, replayed: false };
  }

  async getStatus(
    operationId: string,
  ): Promise<CouncilRealityInspectionOperationStatus> {
    if (!/^[a-f0-9]{64}$/.test(operationId)) {
      throw new Error("Reality Inspection operation identity must be a SHA-256 hex digest.");
    }

    try {
      const directoryInfo = await stat(this.directory);
      if (!directoryInfo.isDirectory()) {
        throw new Error("Configured Reality Inspection storage path is not a directory.");
      }
    } catch (error) {
      if (this.isCode(error, "ENOENT")) {
        return { status: "NOT_FOUND" };
      }
      throw this.storeError("Unable to inspect Reality Inspection operation storage.", error);
    }

    const recordPath = join(this.directory, `${operationId}.json`);
    try {
      await stat(recordPath);
    } catch (error) {
      if (this.isCode(error, "ENOENT")) {
        return { status: "NOT_FOUND" };
      }
      throw this.storeError("Unable to inspect Reality Inspection operation.", error);
    }

    const record = await this.readRecord(recordPath, operationId);
    if (record.status === "IN_PROGRESS") {
      return {
        status: "IN_PROGRESS",
        createdAt: record.createdAt,
      };
    }

    return {
      status: "COMPLETED",
      createdAt: record.createdAt,
      completedAt: record.completedAt!,
    };
  }

  private async ensureDirectory(): Promise<void> {
    try {
      await mkdir(this.directory, { recursive: true, mode: 0o700 });
      const directoryInfo = await stat(this.directory);
      if (!directoryInfo.isDirectory()) {
        throw new Error("Configured Reality Inspection storage path is not a directory.");
      }
      await chmod(this.directory, 0o700);
    } catch (error) {
      throw this.storeError("Reality Inspection idempotency storage is unavailable.", error);
    }
  }

  private async createExclusive(
    filePath: string,
    record: CouncilRealityInspectionStoredRecord,
  ): Promise<void> {
    const handle = await open(filePath, "wx", 0o600);
    try {
      await handle.writeFile(JSON.stringify(this.encrypt(record)), "utf8");
      await handle.sync();
    } finally {
      await handle.close();
    }
    await this.syncDirectory();
  }

  private async replaceAtomically(
    filePath: string,
    record: CouncilRealityInspectionStoredRecord,
  ): Promise<void> {
    const temporaryPath = join(
      this.directory,
      `.${record.operationId}.${randomBytes(12).toString("hex")}.tmp`,
    );
    try {
      const handle = await open(temporaryPath, "wx", 0o600);
      try {
        await handle.writeFile(JSON.stringify(this.encrypt(record)), "utf8");
        await handle.sync();
      } finally {
        await handle.close();
      }

      await rename(temporaryPath, filePath);
      await this.syncDirectory();
    } finally {
      await rm(temporaryPath, { force: true });
    }
  }

  private async readRecord(
    filePath: string,
    expectedOperationId: string,
  ): Promise<CouncilRealityInspectionStoredRecord> {
    try {
      const raw = await readFile(filePath, "utf8");
      const envelope: unknown = JSON.parse(raw);
      const record = this.decrypt(envelope);
      if (
        record.schemaVersion !== 1 ||
        record.operationId !== expectedOperationId ||
        (record.status !== "IN_PROGRESS" && record.status !== "COMPLETED") ||
        !Number.isFinite(Date.parse(record.createdAt)) ||
        (record.status === "COMPLETED" &&
          (!record.completedAt ||
            !Number.isFinite(Date.parse(record.completedAt)) ||
            !this.isArtifact(record.artifact)))
      ) {
        throw new Error("Stored record schema or operation identity is invalid.");
      }
      return record;
    } catch (error) {
      if (error instanceof CouncilRealityInspectionIdempotencyError) throw error;
      throw new CouncilRealityInspectionIdempotencyError(
        "COUNCIL_REALITY_IDEMPOTENCY_STORE_CORRUPT",
        "Reality Inspection idempotency record is unreadable or failed authentication; refusing recapture.",
      );
    }
  }

  private encrypt(record: CouncilRealityInspectionStoredRecord): EncryptedEnvelope {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", this.key, iv);
    cipher.setAAD(Buffer.from(record.operationId, "utf8"));
    const ciphertext = Buffer.concat([
      cipher.update(JSON.stringify(record), "utf8"),
      cipher.final(),
    ]);
    return {
      schemaVersion: 1,
      operationId: record.operationId,
      algorithm: "aes-256-gcm",
      iv: iv.toString("hex"),
      authTag: cipher.getAuthTag().toString("hex"),
      ciphertext: ciphertext.toString("base64"),
    };
  }

  private decrypt(value: unknown): CouncilRealityInspectionStoredRecord {
    if (
      typeof value !== "object" ||
      value === null ||
      (value as Partial<EncryptedEnvelope>).schemaVersion !== 1 ||
      (value as Partial<EncryptedEnvelope>).algorithm !== "aes-256-gcm" ||
      typeof (value as Partial<EncryptedEnvelope>).iv !== "string" ||
      typeof (value as Partial<EncryptedEnvelope>).authTag !== "string" ||
      typeof (value as Partial<EncryptedEnvelope>).ciphertext !== "string"
    ) {
      throw new Error("Invalid encrypted envelope.");
    }

    const envelope = value as EncryptedEnvelope;
    const iv = Buffer.from(envelope.iv, "hex");
    const authTag = Buffer.from(envelope.authTag, "hex");
    if (iv.length !== 12 || authTag.length !== 16) {
      throw new Error("Invalid encrypted envelope parameters.");
    }

    // The opaque operation hash is repeated outside the ciphertext for
    // deterministic lookup, authenticated as GCM additional data, and
    // checked again against the decrypted record below.
    const outer = value as EncryptedEnvelope & { operationId?: string };
    if (typeof outer.operationId !== "string" || !/^[a-f0-9]{64}$/.test(outer.operationId)) {
      throw new Error("Missing operation identity in encrypted envelope.");
    }
    const decipher = createDecipheriv("aes-256-gcm", this.key, iv);
    decipher.setAAD(Buffer.from(outer.operationId, "utf8"));
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(envelope.ciphertext, "base64")),
      decipher.final(),
    ]).toString("utf8");
    const record: unknown = JSON.parse(plaintext);
    if (
      typeof record !== "object" ||
      record === null ||
      (record as Partial<CouncilRealityInspectionStoredRecord>).operationId !== outer.operationId
    ) {
      throw new Error("Encrypted record operation identity mismatch.");
    }
    return record as CouncilRealityInspectionStoredRecord;
  }

  private isArtifact(value: unknown): value is BrowserRealityProofArtifact {
    if (typeof value !== "object" || value === null) return false;
    const candidate = value as Partial<BrowserRealityProofArtifact>;
    return candidate.kind === "BROWSER_REALITY_PROOF_ARTIFACT" &&
      candidate.version === "1.0" &&
      typeof candidate.proofId === "string" &&
      candidate.proofId.length > 0 &&
      candidate.source === "REAL_BROWSER_SCREENSHOT" &&
      typeof candidate.url === "string" &&
      typeof candidate.title === "string" &&
      typeof candidate.capturedAt === "string" &&
      Number.isFinite(Date.parse(candidate.capturedAt)) &&
      typeof candidate.valid === "boolean" &&
      candidate.realityState === "OBSERVED" &&
      candidate.confidence === "HIGH" &&
      Array.isArray(candidate.signals) &&
      candidate.signals.every((signal) => typeof signal === "string") &&
      typeof candidate.content?.visibleText === "string" &&
      Array.isArray(candidate.content?.headings) &&
      candidate.content.headings.every((heading) => typeof heading === "string") &&
      typeof candidate.content?.counts?.headings === "number" &&
      typeof candidate.content?.counts?.interactive === "number" &&
      typeof candidate.content?.counts?.totalElements === "number" &&
      typeof candidate.viewport?.width === "number" &&
      typeof candidate.viewport?.height === "number" &&
      typeof candidate.proof?.screenshotPresent === "boolean" &&
      typeof candidate.proof?.pngSignatureValid === "boolean" &&
      typeof candidate.proof?.viewportValid === "boolean" &&
      typeof candidate.proof?.browserRealityReachable === "boolean" &&
      typeof candidate.proof?.evidenceAccepted === "boolean";
  }

  private async syncDirectory(): Promise<void> {
    let handle;
    try {
      handle = await open(this.directory, "r");
      await handle.sync();
    } catch (error) {
      // Windows does not support opening/syncing directory handles in every
      // Node/filesystem combination. File contents themselves are fsynced.
      if (process.platform !== "win32") throw error;
    } finally {
      await handle?.close();
    }
  }

  private storeError(message: string, cause: unknown): CouncilRealityInspectionIdempotencyError {
    return new CouncilRealityInspectionIdempotencyError(
      "COUNCIL_REALITY_IDEMPOTENCY_STORE_UNAVAILABLE",
      `${message} ${cause instanceof Error ? cause.message : String(cause)}`,
    );
  }

  private isCode(error: unknown, code: string): boolean {
    return typeof error === "object" && error !== null &&
      "code" in error && (error as { code?: string }).code === code;
  }
}
