import { DecisionIntelligenceProviderFactory } from "../provider/DecisionIntelligenceProviderFactory";

export class DecisionIntelligenceCommandAdapter {
    private readonly provider =
        DecisionIntelligenceProviderFactory.create();

    execute() {
        return this.provider.getState();
    }
}