import { FounderDecisionStatus } from "./FounderDecisionStatus";

export interface FounderDecision {
  id: string;

  intent: string;

  context: Record<string, unknown>;

  rationale: string;

  priority: number;

  confidence: number;

  status: FounderDecisionStatus;

  createdAt: number;
}