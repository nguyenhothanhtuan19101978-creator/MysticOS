import type { ContinuationPlan } from "./ContinuationPlan";

export interface ContinuationEvidence {
  id: string;

  type: "CONTINUATION_PLAN";

  planId: string;

  objective: string;

  priority: string;

  confidence: number;

  requiresFounderApproval: boolean;

  createdAt: number;
}

export class ContinuationMemoryEvidenceAdapter {

  public createEvidence(
    plan: ContinuationPlan
  ): ContinuationEvidence {

    return {
      id: `evidence-${Date.now()}`,

      type: "CONTINUATION_PLAN",

      planId: plan.id,

      objective: plan.objective,

      priority: plan.priority,

      confidence: plan.confidence,

      requiresFounderApproval:
        plan.requiresFounderApproval,

      createdAt: Date.now()
    };
  }
}