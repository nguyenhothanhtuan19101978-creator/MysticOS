import type { ContinuationPlan } from "../../continuation/ContinuationPlan";
import type { ExecutionProposal } from "./ExecutionProposal";

export class ExecutionProposalGenerator {

  public generate(
    plan: ContinuationPlan
  ): ExecutionProposal {

    const riskLevel =
      plan.priority === "CRITICAL"
        ? "HIGH"
        : plan.priority === "HIGH"
          ? "MEDIUM"
          : "LOW";

    return {

      id: `proposal-${Date.now()}`,

      intent: {
        objective: plan.objective,

        sourcePlanId: plan.id,

        reason: plan.rationale,

        expectedOutcome:
          "Advance system capability through governed execution."
      },

      riskLevel,

      confidence:
        plan.confidence,

      requiresFounderApproval: true,

      createdAt: Date.now()
    };
  }
}