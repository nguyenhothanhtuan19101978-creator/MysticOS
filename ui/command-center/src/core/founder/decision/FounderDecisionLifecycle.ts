import { FounderDecision } from "./FounderDecision";
import { FounderDecisionStatus } from "./FounderDecisionStatus";

const transitions: Record<
  FounderDecisionStatus,
  FounderDecisionStatus[]
> = {
  PROPOSED: [
    FounderDecisionStatus.EVALUATED,
  ],

  EVALUATED: [
    FounderDecisionStatus.APPROVED,
  ],

  APPROVED: [
    FounderDecisionStatus.ACTIVATED,
  ],

  ACTIVATED: [
    FounderDecisionStatus.EXECUTING,
  ],

  EXECUTING: [
    FounderDecisionStatus.COMPLETED,
  ],

  COMPLETED: [],
};


export class FounderDecisionLifecycle {

  canTransition(
    from: FounderDecisionStatus,
    to: FounderDecisionStatus,
  ): boolean {
    return transitions[from]?.includes(to) ?? false;
  }


  transition(
    decision: FounderDecision,
    next: FounderDecisionStatus,
  ): FounderDecision {

    if (!this.canTransition(decision.status, next)) {
      throw new Error(
        `Invalid FounderDecision transition ${decision.status} -> ${next}`,
      );
    }

    return {
      ...decision,
      status: next,
    };
  }
}