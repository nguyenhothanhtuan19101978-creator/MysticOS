import { DecisionIntelligenceCommandProviderFactory } from "./DecisionIntelligenceCommandProviderFactory";

export class DecisionIntelligenceCommandSurface {
    private readonly provider =
        DecisionIntelligenceCommandProviderFactory.create();

    execute() {
        return this.provider.execute();
    }
}