import { RealityEvolutionProposalEngine } from "./proposal/RealityEvolutionProposalEngine";
import { RealityEvolutionExecutor } from "./executor/RealityEvolutionExecutor";
import { RealityEvolutionValidator } from "./validator/RealityEvolutionValidator";

interface MysticOSRealityEvolutionSignal {
  confidence: number;
}

export class MysticOSRealityEvolutionRuntime {
  proposal = new RealityEvolutionProposalEngine();
  executor = new RealityEvolutionExecutor();
  validator = new RealityEvolutionValidator();

  run(signal: MysticOSRealityEvolutionSignal) {
    const request = this.proposal.generate(signal);
    const evolution = this.executor.execute(request);

    return this.validator.validate(evolution);
  }
}