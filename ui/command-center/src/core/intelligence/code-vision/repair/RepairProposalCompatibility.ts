import type {
  RepairProposal,
} from "./RepairProposal";


/**
 * Legacy repair proposal shape.
 *
 * Previous generations used:
 * issue
 * severity
 * summary
 * confidence
 */
export interface LegacyRepairProposalInput {
  id?: string;
  issue?: string;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  strategy?: unknown;
  summary?: string;
  evidence?: unknown[];
  confidence?: {
    score: number;
    level: string;
  };
  approved?: boolean;
}


/**
 * Compatibility boundary between
 * previous Repair Advisor models
 * and current RepairProposal contract.
 */
export function normalizeRepairProposal(
  input: LegacyRepairProposalInput | RepairProposal,
): RepairProposal {

  if (
    "description" in input &&
    "targetFile" in input &&
    "operation" in input
  ) {
    return input as RepairProposal;
  }


  const severity =
    input.severity ?? "MEDIUM";


  const riskScore =
    severity === "CRITICAL"
      ? 0.9
      : severity === "HIGH"
      ? 0.75
      : severity === "MEDIUM"
      ? 0.5
      : 0.25;


  return {
    id:
      input.id ??
      "legacy-repair-proposal",

    description:
      input.summary ??
      input.issue ??
      "Legacy repair proposal",

    targetFile:
      "unknown",

    operation:
      "COMPATIBILITY",

    riskScore,

    impactLevel:
      severity,

    evidence:
      Array.isArray(input.evidence)
        ? input.evidence
        : [],

    approved:
      input.approved ?? false,

    strategy:
      input.strategy,

  } as RepairProposal;
}

