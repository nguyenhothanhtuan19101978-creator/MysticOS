import {
    DecisionIntelligenceCommandObservationDashboardAdapter
} from "./DecisionIntelligenceCommandObservationDashboardAdapter";



export class DecisionIntelligenceCommandObservationDashboardFactory {


    static create():
        DecisionIntelligenceCommandObservationDashboardAdapter {

        return new DecisionIntelligenceCommandObservationDashboardAdapter();

    }

}