import {
    DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationFactory
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationFactory";

import type {
    DecisionIntelligenceCommandObservationDashboardRuntimeProvider
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeProvider";


export class DecisionIntelligenceCommandObservationDashboardBootstrap {


    static register(
        provider:
            DecisionIntelligenceCommandObservationDashboardRuntimeProvider
    ):
        void {


        const registration =
            DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationFactory.create();


        registration.register(
            provider
        );


    }


}
