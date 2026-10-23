import type { RealityEvolutionProposal } from "../proposal/RealityEvolutionProposalEngine";

export interface RealityEvolutionExecutionResult {
  status: "WAITING_COUNCIL_APPROVAL" | "EVOLUTION_APPLIED";
  target?: string;
}

export class RealityEvolutionExecutor {
  execute(proposal: RealityEvolutionProposal): RealityEvolutionExecutionResult {
    if (!proposal.approved) {
      return {
        status: "WAITING_COUNCIL_APPROVAL",
      };
    }

    return {
      status: "EVOLUTION_APPLIED",
      target: proposal.change,
    };
  }
}