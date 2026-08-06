import type {
    DecisionIntelligenceCommandCenterIntegration
} from "./DecisionIntelligenceCommandCenterIntegration";

import type {
    DecisionIntelligenceCommandSurface
} from "./DecisionIntelligenceCommandSurface";


export class DecisionIntelligenceCommandCenterAdapter
    implements DecisionIntelligenceCommandCenterIntegration {


    constructor(
        private readonly surface:
            DecisionIntelligenceCommandSurface
    ) {}


    getSurface():
        DecisionIntelligenceCommandSurface {

        return this.surface;

    }


}