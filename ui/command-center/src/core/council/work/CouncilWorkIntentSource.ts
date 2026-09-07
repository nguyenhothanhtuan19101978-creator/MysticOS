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
 */
export class CouncilWorkIntentQueue
  implements CouncilWorkIntentSource
{
  private readonly intents: CouncilWorkIntent[] = [];

  publish(intent: CouncilWorkIntent): void {
    this.intents.push(intent);
  }

  async getNextIntent(): Promise<CouncilWorkIntent | null> {
    return this.intents.shift() ?? null;
  }

  size(): number {
    return this.intents.length;
  }
}

export const councilWorkIntentQueue =
  new CouncilWorkIntentQueue();