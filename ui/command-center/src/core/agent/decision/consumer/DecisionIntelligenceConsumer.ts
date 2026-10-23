import { DecisionIntelligenceRuntimeSurfaceFactory } from "../runtime/DecisionIntelligenceRuntimeSurfaceFactory";

export class DecisionIntelligenceConsumer {
    private readonly surface =
        DecisionIntelligenceRuntimeSurfaceFactory.create();

    observe() {
        return this.surface.observe();
    }
}