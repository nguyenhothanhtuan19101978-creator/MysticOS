import {
    DecisionIntelligenceCommandObservationDashboardServiceFactory
} from "./DecisionIntelligenceCommandObservationDashboardServiceFactory";


export interface DecisionIntelligenceCommandObservationDashboardVerification {

    readonly success:
        boolean;


    readonly module:
        "DECISION_INTELLIGENCE_COMMAND_OBSERVATION_DASHBOARD_VERIFICATION";


    readonly evidenceId:
        string;


    readonly observedAt:
        number;

}



export class DecisionIntelligenceCommandObservationDashboardVerifier {


    verify():
        DecisionIntelligenceCommandObservationDashboardVerification {


        const dashboard =
            DecisionIntelligenceCommandObservationDashboardServiceFactory
                .create()
                .observeDashboard();


        return {

            success:
                dashboard.status === "AVAILABLE",


            module:
                "DECISION_INTELLIGENCE_COMMAND_OBSERVATION_DASHBOARD_VERIFICATION",


            evidenceId:
                dashboard.evidenceId,


            observedAt:
                dashboard.observedAt

        };

    }

}
