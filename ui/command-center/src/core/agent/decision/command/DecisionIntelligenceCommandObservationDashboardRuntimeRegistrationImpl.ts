import type {
    DecisionIntelligenceCommandObservationDashboardRuntimeProvider
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeProvider";

import type {
    DecisionIntelligenceCommandObservationDashboardRuntimeRegistration
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeRegistration";


export class DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationImpl
    implements DecisionIntelligenceCommandObservationDashboardRuntimeRegistration {


    private provider?:
        DecisionIntelligenceCommandObservationDashboardRuntimeProvider;


    register(
        provider:
            DecisionIntelligenceCommandObservationDashboardRuntimeProvider
    ):
        void {

        this.provider = provider;

    }


}
