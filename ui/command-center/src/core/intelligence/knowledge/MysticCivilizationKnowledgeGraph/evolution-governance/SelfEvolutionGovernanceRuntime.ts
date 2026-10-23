import type { EvolutionProposal } from "./EvolutionProposal";
import { EvolutionValidator } from "./EvolutionValidator";
import { EvolutionMemoryStore } from "./EvolutionMemoryStore";

export class SelfEvolutionGovernanceRuntime {
    private validator = new EvolutionValidator({
        minimumConfidence: 0.7,
        requireEvidence: true
    });

    private memory = new EvolutionMemoryStore();

    evaluate(proposal: EvolutionProposal) {
        const decision = this.validator.validate(proposal);
        this.memory.record(decision);
        return decision;
    }

    history() {
        return this.memory.all();
    }
}