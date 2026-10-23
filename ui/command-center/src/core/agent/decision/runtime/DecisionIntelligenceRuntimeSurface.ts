import { DecisionIntelligenceRuntimeAdapterFactory } from "../adapter/DecisionIntelligenceRuntimeAdapterFactory";

export class DecisionIntelligenceRuntimeSurface {
    private readonly adapter =
        DecisionIntelligenceRuntimeAdapterFactory.create();

    observe() {
        return this.adapter.observe();
    }
}