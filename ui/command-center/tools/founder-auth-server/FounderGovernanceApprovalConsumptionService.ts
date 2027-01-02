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
const APPROVAL_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const REQUEST_KEYS = [
  "sessionToken",
  "approvalId",
  "intent",
  "policyRevision",
] as const;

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

  async consume(
    request: FounderGovernanceApprovalConsumptionRequest,
  ): Promise<FounderGovernanceApprovalRecord | null> {
    const safeRequest = snapshotRequest(request);
    if (!safeRequest) return null;
    let expected: ReturnType<typeof createFounderGovernanceApprovalSnapshot>;
    try {
      validateFounderGovernancePolicyRevision(safeRequest.policyRevision);
      expected = createFounderGovernanceApprovalSnapshot(
        safeRequest.intent,
        safeRequest.policyRevision,
      );
    } catch {
      return null;
    }

    const firstSession = await this.resolveSession(safeRequest.sessionToken);
    if (!firstSession) return null;

    let stored: unknown;
    try {
      stored = this.ledger.get(safeRequest.approvalId);
    } catch {
      return null;
    }
    const record = snapshotFounderGovernanceApprovalRecord(stored);
    if (
      !record ||
      record.approvalId !== safeRequest.approvalId ||
      record.founderId !== firstSession.founderId ||
      record.founderSessionId !== firstSession.sessionId ||
      record.policyRevision !== safeRequest.policyRevision ||
      record.action !== expected.action ||
      record.resource !== expected.resource ||
      record.requestDigest !== expected.requestDigest
    )
      return null;
    try {
      if (!(await this.verifier.verifyRecord(record))) return null;
    } catch {
      return null;
    }

    // Re-resolve after asynchronous signature verification. The clock is
    // sampled after this lookup so expiry is checked immediately before consume.
    const currentSession = await this.resolveSession(safeRequest.sessionToken);
    if (
      !currentSession ||
      currentSession.founderId !== firstSession.founderId ||
      currentSession.sessionId !== firstSession.sessionId ||
      currentSession.authenticatedAt !== firstSession.authenticatedAt
    )
      return null;

    const now = this.readClock();
    if (now === null || record.approvedAt > now || record.expiresAt <= now)
      return null;

    // Revocation can still race after this check; there is no cross-store
    // transaction between session state and the approval ledger.
    let consumed: unknown;
    try {
      consumed = this.ledger.consumeOnce(record.approvalId, record.nonce, now);
    } catch {
      return null;
    }
    const consumedRecord = snapshotFounderGovernanceApprovalRecord(consumed);
    if (!consumedRecord) return null;
    try {
      if (
        canonicalizeFounderGovernanceJson(consumedRecord) !==
        canonicalizeFounderGovernanceJson(record)
      )
        return null;
    } catch {
      return null;
    }
    return consumedRecord;
  }

  private async resolveSession(
    token: string,
  ): Promise<FounderAuthenticatedSession | null> {
    try {
      const session = await this.sessions.resolve(token);
      if (!session) return null;
      const founderId = session.founderId;
      const sessionId = session.sessionId;
      const authenticatedAt = session.authenticatedAt;
      const lastActiveAt = session.lastActiveAt;
      if (
        typeof founderId !== "string" ||
        founderId.length === 0 ||
        founderId.length > 128 ||
        founderId.trim() !== founderId ||
        typeof sessionId !== "string" ||
        !/^[a-f0-9]{32}$/u.test(sessionId) ||
        !Number.isSafeInteger(authenticatedAt) ||
        authenticatedAt < 0 ||
        !Number.isSafeInteger(lastActiveAt) ||
        lastActiveAt < authenticatedAt
      )
        return null;
      return Object.freeze({
        founderId,
        sessionId,
        authenticatedAt,
        lastActiveAt,
      });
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

function snapshotRequest(
  input: unknown,
): FounderGovernanceApprovalConsumptionRequest | null {
  try {
    if (typeof input !== "object" || input === null || Array.isArray(input))
      return null;
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(input);
    if (
      keys.length !== REQUEST_KEYS.length ||
      keys.some(
        (key) =>
          typeof key !== "string" ||
          !REQUEST_KEYS.includes(key as (typeof REQUEST_KEYS)[number]),
      )
    )
      return null;
    const values: Record<string, unknown> = Object.create(null) as Record<
      string,
      unknown
    >;
    for (const key of REQUEST_KEYS) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (
        !descriptor ||
        descriptor.enumerable !== true ||
        !("value" in descriptor)
      )
        return null;
      values[key] = descriptor.value;
    }
    if (
      typeof values.sessionToken !== "string" ||
      !SESSION_TOKEN_PATTERN.test(values.sessionToken) ||
      typeof values.approvalId !== "string" ||
      !APPROVAL_ID_PATTERN.test(values.approvalId) ||
      typeof values.policyRevision !== "string" ||
      typeof values.intent !== "object" ||
      values.intent === null ||
      Array.isArray(values.intent)
    )
      return null;
    return Object.freeze({
      sessionToken: values.sessionToken,
      approvalId: values.approvalId,
      intent: values.intent as FounderGovernanceApprovalIntent,
      policyRevision: values.policyRevision,
    });
  } catch {
    return null;
  }
}
