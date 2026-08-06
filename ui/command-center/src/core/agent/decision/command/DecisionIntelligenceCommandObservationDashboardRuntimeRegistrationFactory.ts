import type {
    DecisionIntelligenceCommandObservationDashboardRuntimeRegistration
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeRegistration";

import {
    DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationImpl
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationImpl";


export class DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationFactory {


    static create():
        DecisionIntelligenceCommandObservationDashboardRuntimeRegistration {


        return new DecisionIntelligenceCommandObservationDashboardRuntimeRegistrationImpl();


    }


}
