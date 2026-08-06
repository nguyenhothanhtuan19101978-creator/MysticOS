import { DecisionIntelligenceCommandSurface } from "./DecisionIntelligenceCommandSurface";

export class DecisionIntelligenceCommandSurfaceFactory {
    static create(): DecisionIntelligenceCommandSurface {
        return new DecisionIntelligenceCommandSurface();
    }
}