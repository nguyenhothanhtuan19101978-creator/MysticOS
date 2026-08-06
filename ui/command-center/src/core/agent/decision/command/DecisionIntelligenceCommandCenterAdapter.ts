import type {
    DecisionIntelligenceCommandCenterIntegration
} from "./DecisionIntelligenceCommandCenterIntegration";

import type {
    DecisionIntelligenceCommandSurface
} from "./DecisionIntelligenceCommandSurface";


export class DecisionIntelligenceCommandCenterAdapter
    implements DecisionIntelligenceCommandCenterIntegration {


    private readonly surface:
        DecisionIntelligenceCommandSurface;


    constructor(
        surface: DecisionIntelligenceCommandSurface
    ) {

        this.surface = surface;

    }


    register(): void {

        // Read-only command center registration.

    }


    getSurface():
        DecisionIntelligenceCommandSurface {

        return this.surface;

    }


}