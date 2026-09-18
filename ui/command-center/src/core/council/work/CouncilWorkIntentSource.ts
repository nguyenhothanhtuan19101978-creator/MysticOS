import type { CouncilWorkRequest } from "./CouncilWorkContract";

export interface CouncilWorkIntent {
  readonly intentId: string;
  readonly requester: string;
  readonly objective: string;
  readonly question: string;
  readonly checkpoint: string;
  readonly resource?: string;
}

export interface CouncilWorkIntentSource {
  getNextIntent(): Promise<CouncilWorkIntent | null>;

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
  size?(): number;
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

  private readonly listeners =
    new Set<() => void>();

  publish(intent: CouncilWorkIntent): void {
    this.intents.push(intent);

    for (const listener of this.listeners) {
      listener();
    }
  }

  async getNextIntent(): Promise<CouncilWorkIntent | null> {
    return this.intents.shift() ?? null;
  }

  size(): number {
    return this.intents.length;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const councilWorkIntentQueue =
  new CouncilWorkIntentQueue();
