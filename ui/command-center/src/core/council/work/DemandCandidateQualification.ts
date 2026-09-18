import type { CouncilWorkIntent } from "./CouncilWorkIntentSource";
import type { DemandCandidate } from "./DemandCandidate";

export type DemandCandidateQualificationResult =
  | {
      readonly status: "WAIT";
      readonly reason: "INSUFFICIENT_DEMAND_SEMANTICS";
    }
  | {
      readonly status: "FORM";
      readonly intent: CouncilWorkIntent;
    };

export function qualifyDemandCandidate(
  candidate: DemandCandidate,
): DemandCandidateQualificationResult {
  const requiredFields = [
    candidate.candidateId,
    candidate.issue,
    candidate.target,
    candidate.provenance,
    candidate.evidencePath,
    candidate.objective,
    candidate.question,
    candidate.checkpoint,
  ];

  if (requiredFields.some(value => value.trim().length === 0)) {
    return {
      status: "WAIT",
      reason: "INSUFFICIENT_DEMAND_SEMANTICS",
    };
  }

  return {
    status: "FORM",
    intent: {
      intentId: candidate.candidateId,
      requester: candidate.provenance,
      objective: candidate.objective,
      question: candidate.question,
      checkpoint: candidate.checkpoint,
      resource: candidate.evidencePath,
    },
  };
}
