import type { EvolutionProposalContract } from "../../../agent/evolution/proposal/EvolutionProposalContract";

export class MysticOSRealityEvolutionRuntime {
  private proposals: EvolutionProposalContract[] = [];

  submit(proposal: EvolutionProposalContract): void {
    this.proposals.push(proposal);
  }

  all(): EvolutionProposalContract[] {
    return this.proposals;
  }
}
