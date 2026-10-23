import type { DecisionIntelligenceCommandSurface } from "./DecisionIntelligenceCommandSurface";

export interface DecisionIntelligenceCommandCenterIntegration {
    register(): void;

    getSurface(): DecisionIntelligenceCommandSurface;
}