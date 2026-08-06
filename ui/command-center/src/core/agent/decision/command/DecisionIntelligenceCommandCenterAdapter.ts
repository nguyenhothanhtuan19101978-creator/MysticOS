import type { DecisionIntelligenceCommandSurface } from "./DecisionIntelligenceCommandSurface";
import type { DecisionIntelligenceCommandCenterIntegration } from "./DecisionIntelligenceCommandCenterIntegration";
import { DecisionIntelligenceCommandSurfaceFactory } from "./DecisionIntelligenceCommandSurfaceFactory";
import { DecisionIntelligenceCommandProviderFactory } from "./DecisionIntelligenceCommandProviderFactory";

export class DecisionIntelligenceCommandCenterAdapter
    implements DecisionIntelligenceCommandCenterIntegration {

    private readonly surface: DecisionIntelligenceCommandSurface;

    private readonly provider =
        DecisionIntelligenceCommandProviderFactory.create();

    constructor(
        private readonly factory: DecisionIntelligenceCommandSurfaceFactory
    ) {
        this.surface = this.factory.create();
    }

    register(): void {
        this.provider.execute();
    }

    getSurface(): DecisionIntelligenceCommandSurface {
        return this.surface;
    }
}