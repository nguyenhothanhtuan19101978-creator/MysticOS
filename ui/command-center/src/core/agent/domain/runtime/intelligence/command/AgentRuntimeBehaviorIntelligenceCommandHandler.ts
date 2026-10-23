import type {
    AgentRuntimeBehaviorIntelligenceCommand
} from "./AgentRuntimeBehaviorIntelligenceCommand";


export interface AgentRuntimeBehaviorIntelligenceCommandResult {
    readonly commandId: string;
    readonly agentId: string;
    readonly status: string;
}


export class AgentRuntimeBehaviorIntelligenceCommandHandler {

    static handle(
        command: AgentRuntimeBehaviorIntelligenceCommand
    ): AgentRuntimeBehaviorIntelligenceCommandResult {

        return {
            commandId: command.commandId,
            agentId: command.agentId,
            status: "OBSERVATION_REQUESTED"
        };
    }
}