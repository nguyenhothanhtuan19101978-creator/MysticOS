import { createHash } from "node:crypto";
import { chmod, mkdir, open, readFile, rm, stat } from "node:fs/promises";
import type { FileHandle } from "node:fs/promises";
import { join } from "node:path";

import type {
  CouncilRealityRecoveryAuditEvent,
  CouncilRealityRecoveryAuditStore,
  CouncilRealityRecoveryDecision,
} from "./CouncilRealityInspectionRecoveryAudit.js";
import { COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY } from "./CouncilRealityInspectionRecoveryAudit.js";

const ZERO_HASH = null;

function eventPayload(event: CouncilRealityRecoveryAuditEvent) {
  return {
    schemaVersion: event.schemaVersion,
    eventId: event.eventId,
    operationIdHash: event.operationIdHash,
    operatorId: event.operatorId,
    capability: event.capability,
    decision: event.decision,
    reason: event.reason,
    recordedAt: event.recordedAt,
    previousEventHash: event.previousEventHash,
  };
}

function calculateEventHash(event: CouncilRealityRecoveryAuditEvent): string {
  return createHash("sha256")
    .update(JSON.stringify(eventPayload(event)), "utf8")
    .digest("hex");
}

function isDecision(value: unknown): value is CouncilRealityRecoveryDecision {
  return (
    value === "CONFIRM_OUTCOME_UNKNOWN" ||
    value === "CONFIRM_COMMITTED_RESULT" ||
    value === "CLOSE_INVESTIGATION_NO_EFFECT"
  );
}

function isEvent(value: unknown): value is CouncilRealityRecoveryAuditEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Partial<CouncilRealityRecoveryAuditEvent>;
  return (
    event.schemaVersion === 1 &&
    typeof event.eventId === "string" &&
    /^[a-zA-Z0-9._:-]{1,128}$/.test(event.eventId) &&
    typeof event.operationIdHash === "string" &&
    /^[a-f0-9]{64}$/.test(event.operationIdHash) &&
    typeof event.operatorId === "string" &&
    /^[a-zA-Z0-9._:-]{1,128}$/.test(event.operatorId) &&
    event.capability === COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY &&
    isDecision(event.decision) &&
    typeof event.reason === "string" &&
    event.reason.trim().length >= 8 &&
    event.reason.length <= 1000 &&
    typeof event.recordedAt === "string" &&
    Number.isFinite(Date.parse(event.recordedAt)) &&
    (event.previousEventHash === null ||
      (typeof event.previousEventHash === "string" &&
        /^[a-f0-9]{64}$/.test(event.previousEventHash))) &&
    typeof event.eventHash === "string" &&
    /^[a-f0-9]{64}$/.test(event.eventHash)
  );
}

/**
 * Single-host append-only JSONL audit log.
 *
 * A process-exclusive lock serializes writers. Each line is validated against
 * the previous hash and fsynced before the lock is released. A stale lock left
 * by a process crash intentionally blocks further writes; an operator must
 * inspect the host and resolve it out-of-band. No automatic lock stealing,
 * truncation, repair, or event deletion is provided.
 *
 * SHA-256 chaining is tamper-evident, not tamper-proof: an attacker able to
 * rewrite the whole file can recompute the chain. Protect the directory with
 * OS permissions and export checkpoints to an independently controlled system.
 */
export class CouncilRealityInspectionFileRecoveryAuditStore implements CouncilRealityRecoveryAuditStore {
  private readonly directory: string;
  private readonly logPath: string;
  private readonly lockPath: string;

  constructor(options: { directory: string }) {
    if (!options.directory.trim()) {
      throw new Error("Reality recovery audit directory is required.");
    }
    this.directory = options.directory;
    this.logPath = join(this.directory, "recovery-audit.jsonl");
    this.lockPath = join(this.directory, "recovery-audit.lock");
  }

  async getLatestEventHash(): Promise<string | null> {
    return this.withExclusiveLock(async () => {
      const events = await this.readAndVerify();
      return events.length === 0
        ? ZERO_HASH
        : events[events.length - 1]!.eventHash;
    });
  }

  async append(event: CouncilRealityRecoveryAuditEvent): Promise<void> {
    if (!isEvent(event)) {
      throw new Error("Recovery audit event schema is invalid.");
    }
    if (calculateEventHash(event) !== event.eventHash) {
      throw new Error(
        "Recovery audit event hash does not match its canonical payload.",
      );
    }

    await this.withExclusiveLock(async () => {
      const events = await this.readAndVerify();
      const currentHead =
        events.length === 0 ? ZERO_HASH : events[events.length - 1]!.eventHash;
      if (event.previousEventHash !== currentHead) {
        throw new Error(
          "Recovery audit chain head changed; refusing stale or concurrent append.",
        );
      }
      if (events.some((existing) => existing.eventId === event.eventId)) {
        throw new Error("Recovery audit event ID already exists.");
      }

      const handle = await open(this.logPath, "a", 0o600);
      try {
        await handle.writeFile(`${JSON.stringify(event)}\n`, "utf8");
        await handle.sync();
      } finally {
        await handle.close();
      }
      await this.syncDirectory();
    });
  }

  private async withExclusiveLock<T>(operation: () => Promise<T>): Promise<T> {
    await this.ensureDirectory();
    let lock: FileHandle | undefined;
    try {
      lock = await open(this.lockPath, "wx", 0o600);
      await lock.writeFile(
        JSON.stringify({
          pid: process.pid,
          acquiredAt: new Date().toISOString(),
        }),
        "utf8",
      );
      await lock.sync();
      return await operation();
    } catch (error) {
      if (this.isCode(error, "EEXIST")) {
        throw new Error(
          "Recovery audit store is locked; refusing concurrent or stale-lock access.",
          { cause: error },
        );
      }
      throw error;
    } finally {
      if (lock) {
        try {
          await lock.close();
        } finally {
          // Only the process that created the exclusive lock may remove it.
          await rm(this.lockPath, { force: true });
        }
      }
    }
  }

  private async ensureDirectory(): Promise<void> {
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
    const info = await stat(this.directory);
    if (!info.isDirectory()) {
      throw new Error("Configured recovery audit path is not a directory.");
    }
    await chmod(this.directory, 0o700);
  }

  private async readAndVerify(): Promise<CouncilRealityRecoveryAuditEvent[]> {
    let raw: string;
    try {
      raw = await readFile(this.logPath, "utf8");
    } catch (error) {
      if (this.isCode(error, "ENOENT")) return [];
      throw error;
    }
    if (raw.length === 0) return [];
    if (!raw.endsWith("\n")) {
      throw new Error(
        "Recovery audit log has an incomplete trailing record; refusing append.",
      );
    }

    const lines = raw.slice(0, -1).split("\n");
    const events: CouncilRealityRecoveryAuditEvent[] = [];
    const eventIds = new Set<string>();
    let previousHash: string | null = null;

    for (const line of lines) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(line);
      } catch {
        throw new Error(
          "Recovery audit log contains malformed JSON; refusing append.",
        );
      }
      if (!isEvent(parsed)) {
        throw new Error(
          "Recovery audit log contains an invalid event schema; refusing append.",
        );
      }
      if (parsed.previousEventHash !== previousHash) {
        throw new Error(
          "Recovery audit hash chain linkage is invalid; refusing append.",
        );
      }
      if (calculateEventHash(parsed) !== parsed.eventHash) {
        throw new Error(
          "Recovery audit event hash verification failed; refusing append.",
        );
      }
      if (eventIds.has(parsed.eventId)) {
        throw new Error(
          "Recovery audit log contains a duplicate event ID; refusing append.",
        );
      }
      eventIds.add(parsed.eventId);
      events.push(parsed);
      previousHash = parsed.eventHash;
    }
    return events;
  }

  private async syncDirectory(): Promise<void> {
    let handle;
    try {
      handle = await open(this.directory, "r");
      await handle.sync();
    } catch (error) {
      if (process.platform !== "win32") throw error;
    } finally {
      await handle?.close();
    }
  }

  private isCode(error: unknown, code: string): boolean {
    return (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === code
    );
  }
}
