import type { ExecutionIntent } from "./ExecutionIntent";
import type { ExecutionRiskLevel } from "./ExecutionRiskLevel";

export interface ExecutionProposal {
  id: string;

  intent: ExecutionIntent;

  riskLevel: ExecutionRiskLevel;

  confidence: number;

  requiresFounderApproval: boolean;

  createdAt: number;
}
