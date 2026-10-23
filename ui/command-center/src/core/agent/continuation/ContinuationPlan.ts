export type ContinuationPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export interface ContinuationPlan {
  id: string;

  source: string;

  objective: string;

  rationale: string;

  priority: ContinuationPriority;

  confidence: number;

  requiresFounderApproval: boolean;

  createdAt: number;
}