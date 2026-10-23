import { DecisionIntelligenceProvider } from "./DecisionIntelligenceProvider";

export class DecisionIntelligenceProviderFactory {
    static create(): DecisionIntelligenceProvider {
        return new DecisionIntelligenceProvider();
    }
}