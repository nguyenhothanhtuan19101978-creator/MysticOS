import {
    AgentRuntimeBehaviorIntelligenceObservationAdapter
} from "./AgentRuntimeBehaviorIntelligenceObservationAdapter";


export class AgentRuntimeBehaviorIntelligenceObservationFactory {

    static create():
        typeof AgentRuntimeBehaviorIntelligenceObservationAdapter {

        return AgentRuntimeBehaviorIntelligenceObservationAdapter;
    }
}