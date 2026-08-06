import type {
    AgentRuntimeBehaviorIntelligenceConsumerContract
} from "./AgentRuntimeBehaviorIntelligenceConsumerContract";


export class AgentRuntimeBehaviorIntelligenceConsumerFactory {

    static create(
        consumer: AgentRuntimeBehaviorIntelligenceConsumerContract
    ): AgentRuntimeBehaviorIntelligenceConsumerContract {

        return consumer;
    }
}