import type { CouncilWorkRequest } from "./CouncilWorkContract";

export interface CouncilWorkIntent {
  readonly intentId: string;
  readonly requester: string;
  readonly objective: string;
  readonly question: string;
  readonly checkpoint: string;
  readonly resource?: string;
  /** Set only by the durable-checkpoint interpreter; never carries credentials. */
  readonly resumeRootWorkId?: string;
}

export interface CouncilWorkIntentClaim {
  readonly intent: CouncilWorkIntent;
  readonly ownerId: string;
  readonly claimToken: string;
  /** Monotonically increases for each successful claim/reclaim of this intent. */
  readonly fencingGeneration: number;
}

export interface CouncilWorkIntentSource {
  getNextIntent(): Promise<CouncilWorkIntent | null>;
  publish?(intent: CouncilWorkIntent): boolean | Promise<boolean>;
  claimNext?(ownerId: string, leaseMs: number): Promise<CouncilWorkIntentClaim | null>;
  acknowledge?(claim: CouncilWorkIntentClaim): Promise<boolean>;
  release?(claim: CouncilWorkIntentClaim): Promise<boolean>;
  renew?(claim: CouncilWorkIntentClaim, leaseMs: number): Promise<boolean>;

  /**
   * Optional lifecycle notification.
   *
   * The source remains passive: publishing an intent only
   * notifies subscribers. It does not execute Council work.
   */
  subscribe?(listener: () => void): () => void;

  /**
   * Optional queue inspection used by the autonomous runtime
   * to determine whether more work is pending.
   */
  size?(): number | Promise<number>;
}

export function councilWorkIntentToRequest(
  intent: CouncilWorkIntent,
  securityContext: CouncilWorkRequest["securityContext"],
): CouncilWorkRequest {
  return {
    requester: intent.requester,
    workId: intent.intentId,
    objective: intent.objective,
    question: intent.question,
    checkpoint: intent.checkpoint,
    resource: intent.resource,
    ...(intent.resumeRootWorkId
      ? { rootWorkId: intent.resumeRootWorkId }
      : {}),
    securityContext,
  };
}

/**
 * Production boundary implementation.
 *
 * The source itself does not invent work.
 * A producer must explicitly publish an intent before Council can consume it.
 *
 * Notification is deliberately separated from execution:
 * publish() only stores the intent and notifies subscribers.
 */
export class CouncilWorkIntentQueue
  implements CouncilWorkIntentSource
{
  private readonly intents: CouncilWorkIntent[] = [];
  private readonly publishedIntentIds = new Set<string>();

  private readonly listeners =
    new Set<() => void>();

  private readonly claims = new Map<string, {
    ownerId: string;
    claimToken: string;
    leaseExpiresAt: number;
    fencingGeneration: number;
  }>();

  private readonly claimGenerations = new Map<string, number>();

  publish(intent: CouncilWorkIntent): boolean {
    if (this.publishedIntentIds.has(intent.intentId)) {
      console.log(
        "[TRACE INTENT QUEUE] DUPLICATE PENDING INTENT SKIPPED",
        { intentId: intent.intentId },
      );
      return false;
    }
    console.log(
      "[TRACE INTENT QUEUE] PUBLISH ENTER",
      {
        intentId: intent.intentId,
        requester: intent.requester,
        objective: intent.objective,
      },
    );

    this.intents.push(intent);
    this.publishedIntentIds.add(intent.intentId);

    console.log(
      "[TRACE INTENT QUEUE] SIZE AFTER PUBLISH",
      this.intents.length,
    );

    console.log(
      "[TRACE INTENT QUEUE] LISTENER COUNT",
      this.listeners.size,
    );

    for (const listener of this.listeners) {
      console.log(
        "[TRACE INTENT QUEUE] NOTIFY SUBSCRIBER ENTER",
      );

      listener();

      console.log(
        "[TRACE INTENT QUEUE] NOTIFY SUBSCRIBER EXIT",
      );
    }

    console.log(
      "[TRACE INTENT QUEUE] PUBLISH EXIT",
      {
        size: this.intents.length,
      },
    );
    return true;
  }

  async claimNext(ownerId: string, leaseMs: number): Promise<CouncilWorkIntentClaim | null> {
    if (!ownerId.trim() || !Number.isFinite(leaseMs) || leaseMs <= 0) {
      throw new Error("A non-empty ownerId and positive lease duration are required");
    }
    const now = Date.now();
    for (let index = 0; index < this.intents.length; index += 1) {
      const intent = this.intents[index];
      const current = this.claims.get(intent.intentId);
      if (current && current.leaseExpiresAt > now) continue;
      const claimToken = globalThis.crypto?.randomUUID?.();
      if (!claimToken) throw new Error("A cryptographically secure UUID provider is required for queue claims");
      const fencingGeneration = (this.claimGenerations.get(intent.intentId) ?? 0) + 1;
      this.claimGenerations.set(intent.intentId, fencingGeneration);
      this.claims.set(intent.intentId, {
        ownerId,
        claimToken,
        leaseExpiresAt: now + leaseMs,
        fencingGeneration,
      });
      return { intent, ownerId, claimToken, fencingGeneration };
    }
    return null;
  }

  async acknowledge(claim: CouncilWorkIntentClaim): Promise<boolean> {
    return this.finishClaim(claim);
  }

  async release(claim: CouncilWorkIntentClaim): Promise<boolean> {
    const current = this.claims.get(claim.intent.intentId);
    if (!current || current.ownerId !== claim.ownerId ||
        current.claimToken !== claim.claimToken ||
        current.fencingGeneration !== claim.fencingGeneration || current.leaseExpiresAt <= Date.now()) {
      return false;
    }
    this.claims.delete(claim.intent.intentId);
    return true;
  }

  async renew(claim: CouncilWorkIntentClaim, leaseMs: number): Promise<boolean> {
    if (!Number.isFinite(leaseMs) || leaseMs <= 0) throw new Error("Lease duration must be positive");
    const current = this.claims.get(claim.intent.intentId);
    if (!current || current.ownerId !== claim.ownerId ||
        current.claimToken !== claim.claimToken ||
        current.fencingGeneration !== claim.fencingGeneration || current.leaseExpiresAt <= Date.now()) {
      return false;
    }
    current.leaseExpiresAt = Date.now() + leaseMs;
    return true;
  }

  private finishClaim(claim: CouncilWorkIntentClaim): boolean {
    const current = this.claims.get(claim.intent.intentId);
    if (!current || current.ownerId !== claim.ownerId ||
        current.claimToken !== claim.claimToken ||
        current.fencingGeneration !== claim.fencingGeneration || current.leaseExpiresAt <= Date.now()) {
      return false;
    }
    this.claims.delete(claim.intent.intentId);
    const index = this.intents.findIndex((intent) => intent.intentId === claim.intent.intentId);
    if (index >= 0) this.intents.splice(index, 1);
    this.publishedIntentIds.delete(claim.intent.intentId);
    return true;
  }

  async getNextIntent(): Promise<CouncilWorkIntent | null> {
    console.log(
      "[TRACE INTENT QUEUE] GET NEXT ENTER",
      {
        size: this.intents.length,
      },
    );

    const intent =
      this.intents.shift() ?? null;

    if (intent !== null) {
      // The guard is for duplicate *pending* intents, not lifetime deduplication.
      // A durable checkpoint may legitimately requeue the same work after restart.
      this.publishedIntentIds.delete(intent.intentId);
    }

    console.log(
      "[TRACE INTENT QUEUE] GET NEXT EXIT",
      {
        found: intent !== null,
        intentId: intent?.intentId,
        size: this.intents.length,
      },
    );

    return intent;
  }

  size(): number {
    const size = this.intents.length;

    console.log(
      "[TRACE INTENT QUEUE] SIZE",
      size,
    );

    return size;
  }

  subscribe(listener: () => void): () => void {
    console.log(
      "[TRACE INTENT QUEUE] SUBSCRIBE ENTER",
      {
        listenerCountBefore:
          this.listeners.size,
      },
    );

    this.listeners.add(listener);

    console.log(
      "[TRACE INTENT QUEUE] SUBSCRIBE COMPLETE",
      {
        listenerCountAfter:
          this.listeners.size,
      },
    );

    return () => {
      console.log(
        "[TRACE INTENT QUEUE] UNSUBSCRIBE",
        {
          listenerCountBefore:
            this.listeners.size,
        },
      );

      this.listeners.delete(listener);

      console.log(
        "[TRACE INTENT QUEUE] UNSUBSCRIBE COMPLETE",
        {
          listenerCountAfter:
            this.listeners.size,
        },
      );
    };
  }
}

export const councilWorkIntentQueue =
  new CouncilWorkIntentQueue();
