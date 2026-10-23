import {
    DecisionIntelligenceCommandObservationDashboardService
} from "./DecisionIntelligenceCommandObservationDashboardService";

import {
    DecisionIntelligenceCommandObservationSurfaceFactory
} from "./DecisionIntelligenceCommandObservationSurfaceFactory";


export class DecisionIntelligenceCommandObservationDashboardServiceFactory {


    static create():
        DecisionIntelligenceCommandObservationDashboardService {


        const surface =
            DecisionIntelligenceCommandObservationSurfaceFactory.create();


        return new DecisionIntelligenceCommandObservationDashboardService(
            surface
        );

    }

}
