export interface RealityEvolutionProposal {
  [key: string]: unknown;
}

export class MysticOSRealityEvolutionRuntime {
  private proposals: RealityEvolutionProposal[] = [];

  submit(proposal: RealityEvolutionProposal) {
    this.proposals.push(proposal);
  }

  all(): RealityEvolutionProposal[] {
    return this.proposals;
  }
}