import { DecisionIntelligenceCommandObservationAdapter }
    from "./DecisionIntelligenceCommandObservationAdapter";

export class DecisionIntelligenceCommandObservationAdapterFactory {

    static create():
        DecisionIntelligenceCommandObservationAdapter {

        return new DecisionIntelligenceCommandObservationAdapter();

    }

}