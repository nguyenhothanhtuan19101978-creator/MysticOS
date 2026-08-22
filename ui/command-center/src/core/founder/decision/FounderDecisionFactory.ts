import { FounderDecision } from "./FounderDecision";
import { FounderDecisionStatus } from "./FounderDecisionStatus";


export class FounderDecisionFactory {

  create(
    intent: string,
    context: Record<string, unknown>,
    rationale: string,
    priority = 0,
    confidence = 0,
  ): FounderDecision {

    return {
      id: crypto.randomUUID(),

      intent,

      context,

      rationale,

      priority,

      confidence,

      status:
        FounderDecisionStatus.PROPOSED,

      createdAt: Date.now(),
    };
  }
}