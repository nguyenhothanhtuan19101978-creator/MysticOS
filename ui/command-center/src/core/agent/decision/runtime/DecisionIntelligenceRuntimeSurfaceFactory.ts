import { DecisionIntelligenceRuntimeSurface } from "./DecisionIntelligenceRuntimeSurface";

export class DecisionIntelligenceRuntimeSurfaceFactory {
    static create(): DecisionIntelligenceRuntimeSurface {
        return new DecisionIntelligenceRuntimeSurface();
    }
}