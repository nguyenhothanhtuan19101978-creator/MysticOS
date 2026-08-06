import { DecisionIntelligenceCommandProvider } from "./DecisionIntelligenceCommandProvider";

export class DecisionIntelligenceCommandProviderFactory {
    static create(): DecisionIntelligenceCommandProvider {
        return new DecisionIntelligenceCommandProvider();
    }
}