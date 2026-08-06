import type { DecisionIntelligenceCommandSurface } from "./DecisionIntelligenceCommandSurface";
import type { DecisionIntelligenceCommandCenterIntegration } from "./DecisionIntelligenceCommandCenterIntegration";
import { DecisionIntelligenceCommandSurfaceFactory } from "./DecisionIntelligenceCommandSurfaceFactory";

export class DecisionIntelligenceCommandCenterAdapter
    implements DecisionIntelligenceCommandCenterIntegration {

    private readonly surface: DecisionIntelligenceCommandSurface;

    constructor(
        private readonly factory: DecisionIntelligenceCommandSurfaceFactory
    ) {
        this.surface = this.factory.create();
    }

    register(): void {
        // Command Center registration boundary.
        // Actual registry wiring will be handled by integration layer.
    }

    getSurface(): DecisionIntelligenceCommandSurface {
        return this.surface;
    }
}