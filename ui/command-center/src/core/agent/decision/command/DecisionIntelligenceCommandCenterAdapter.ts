import type {
    DecisionIntelligenceCommandCenterIntegration
} from "./DecisionIntelligenceCommandCenterIntegration";

import type {
    DecisionIntelligenceCommandSurface
} from "./DecisionIntelligenceCommandSurface";

import {
    DecisionIntelligenceCommandSurfaceFactory
} from "./DecisionIntelligenceCommandSurfaceFactory";

export class DecisionIntelligenceCommandCenterAdapter
    implements DecisionIntelligenceCommandCenterIntegration {

    private readonly surface:
        DecisionIntelligenceCommandSurface;

    constructor() {

        this.surface =
            DecisionIntelligenceCommandSurfaceFactory.create();

    }

    getSurface():
        DecisionIntelligenceCommandSurface {

        return this.surface;

    }

}