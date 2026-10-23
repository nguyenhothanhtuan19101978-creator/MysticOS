import { IntelligenceDecisionEngine } from "./IntelligenceDecisionEngine";
import type { CivilizationDecisionContext } from "./IntelligenceDecisionEngine";
import { DecisionMemoryStore } from "./DecisionMemoryStore";

export class CivilizationDecisionRuntime {
    private engine = new IntelligenceDecisionEngine();
    private memory = new DecisionMemoryStore();

    decide(context: CivilizationDecisionContext) {
        const decision = this.engine.evaluate(context);
        this.memory.store(decision);
        return decision;
    }

    history() {
        return this.memory.all();
    }
}