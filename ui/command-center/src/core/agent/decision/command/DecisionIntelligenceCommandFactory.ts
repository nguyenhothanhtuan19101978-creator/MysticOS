import type { DecisionIntelligenceCommandContract } from "./DecisionIntelligenceCommandContract";
import { DecisionIntelligenceCommand } from "./DecisionIntelligenceCommand";

export class DecisionIntelligenceCommandFactory {
    static create(): DecisionIntelligenceCommandContract {
        return new DecisionIntelligenceCommand();
    }
}