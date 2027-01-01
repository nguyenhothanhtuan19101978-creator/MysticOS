import type {
  FounderAuthenticatedSession,
  FounderAuthenticationSessionService,
} from "./FounderAuthenticationSessionService.js";
import {
  canonicalizeFounderGovernanceJson,
  createFounderGovernanceApprovalSnapshot,
  validateFounderGovernancePolicyRevision,
  type FounderGovernanceApprovalIntent,
  type FounderGovernanceApprovalLedger,
  type FounderGovernanceApprovalRecord,
} from "../auth-contracts/FounderGovernanceApproval.js";
import {
  snapshotFounderGovernanceApprovalRecord,
  type FounderGovernanceApprovalVerifier,
} from "./FounderGovernanceApprovalVerifier.js";

const SESSION_TOKEN_PATTERN = /^[a-f0-9]{64}$/u;
const APPROVAL_ID_PATTERN = /^[0-9a-f-]{36}$/u;

export interface FounderGovernanceApprovalConsumptionRequest {
  readonly sessionToken: string;
  readonly approvalId: string;
  readonly intent: FounderGovernanceApprovalIntent;
  readonly policyRevision: string;
}

export interface FounderGovernanceApprovalConsumptionServiceOptions {
  readonly sessions: Pick<FounderAuthenticationSessionService, "resolve">;
  readonly ledger: Pick<FounderGovernanceApprovalLedger, "get" | "consumeOnce">;
  readonly verifier: Pick<FounderGovernanceApprovalVerifier, "verifyRecord">;
  readonly now?: () => number;
}

/** Verifies and atomically consumes one approval bound to the current live Founder session. */
export class FounderGovernanceApprovalConsumptionService {
  private readonly sessions: FounderGovernanceApprovalConsumptionServiceOptions["sessions"];
  private readonly ledger: FounderGovernanceApprovalConsumptionServiceOptions["ledger"];
  private readonly verifier: FounderGovernanceApprovalConsumptionServiceOptions["verifier"];
  private readonly now: () => number;

  constructor(options: FounderGovernanceApprovalConsumptionServiceOptions) {
    this.sessions = options.sessions;
    this.ledger = options.ledger;
    this.verifier = options.verifier;
    this.now = options.now ?? Date.now;
  }

  async consume(request: FounderGovernanceApprovalConsumptionRequest): Promise<FounderGovernanceApprovalRecord | null> {
    if (!request || typeof request !== "object" ||
        typeof request.sessionToken !== "string" || !SESSION_TOKEN_PATTERN.test(request.sessionToken) ||
        typeof request.approvalId !== "string" || !APPROVAL_ID_PATTERN.test(request.approvalId)) return null;

    let policyRevision: string;
    let expected: ReturnType<typeof createFounderGovernanceApprovalSnapshot>;
    try {
      policyRevision = request.policyRevision;
      validateFounderGovernancePolicyRevision(policyRevision);
      expected = createFounderGovernanceApprovalSnapshot(request.intent, policyRevision);
    } catch {
      return null;
    }

    const firstSession = await this.resolveSession(request.sessionToken);
    if (!firstSession) return null;

    let stored: unknown;
    try {
      stored = this.ledger.get(request.approvalId);
    } catch {
      return null;
    }
    const record = snapshotFounderGovernanceApprovalRecord(stored);
    if (!record || record.approvalId !== request.approvalId ||
        record.founderId !== firstSession.founderId ||
        record.founderSessionId !== firstSession.sessionId ||
        record.policyRevision !== policyRevision ||
        record.action !== expected.action ||
        record.resource !== expected.resource ||
        record.requestDigest !== expected.requestDigest ||
        !await this.verifier.verifyRecord(record)) return null;

    const now = this.readClock();
    if (now === null || record.approvedAt > now || record.expiresAt <= now) return null;

    // Re-resolve after all asynchronous verification and immediately before the
    // atomic ledger operation. Revocation can still race after this check; the
    // ledger guarantees one-time consumption, not a cross-store transaction.
    const currentSession = await this.resolveSession(request.sessionToken);
    if (!currentSession ||
        currentSession.founderId !== firstSession.founderId ||
        currentSession.sessionId !== firstSession.sessionId ||
        currentSession.authenticatedAt !== firstSession.authenticatedAt) return null;

    let consumed: unknown;
    try {
      consumed = this.ledger.consumeOnce(record.approvalId, record.nonce, now);
    } catch {
      return null;
    }
    const consumedRecord = snapshotFounderGovernanceApprovalRecord(consumed);
    if (!consumedRecord ||
        canonicalizeFounderGovernanceJson(consumedRecord) !== canonicalizeFounderGovernanceJson(record)) return null;
    return consumedRecord;
  }

  private async resolveSession(token: string): Promise<FounderAuthenticatedSession | null> {
    try {
      const session = await this.sessions.resolve(token);
      if (!session || typeof session.founderId !== "string" ||
          session.founderId.length === 0 || session.founderId.length > 128 ||
          session.founderId.trim() !== session.founderId ||
          typeof session.sessionId !== "string" || !/^[a-f0-9]{32}$/u.test(session.sessionId) ||
          !Number.isSafeInteger(session.authenticatedAt) || session.authenticatedAt < 0 ||
          !Number.isSafeInteger(session.lastActiveAt) || session.lastActiveAt < session.authenticatedAt) return null;
      return session;
    } catch {
      return null;
    }
  }

  private readClock(): number | null {
    try {
      const value = this.now();
      return Number.isSafeInteger(value) && value >= 0 ? value : null;
    } catch {
      return null;
    }
  }
}
