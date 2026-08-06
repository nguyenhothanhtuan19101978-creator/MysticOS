import { DecisionIntelligenceCommandAdapter } from "./DecisionIntelligenceCommandAdapter";

export class DecisionIntelligenceCommandAdapterFactory {
    static create(): DecisionIntelligenceCommandAdapter {
        return new DecisionIntelligenceCommandAdapter();
    }
}