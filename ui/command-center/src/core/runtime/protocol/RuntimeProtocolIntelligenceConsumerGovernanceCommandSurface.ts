/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Surface
 *
 * MCK-029A.5.32
 *
 * Exposes governance command observations
 * for Command Center visibility.
 *
 * MUST NOT:
 * - execute commands
 * - create decisions
 * - grant permissions
 * - mutate runtime state
 */


import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandObservation
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandAdapter";



export interface RuntimeProtocolIntelligenceConsumerGovernanceCommandSurface {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_SURFACE";


    command:
        "OBSERVE_CONSUMER_GOVERNANCE";


    status:
        "HEALTHY"
        | "WARNING"
        | "CRITICAL";


    message:
        string;


    auditReference:
        string;


    displayedAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerGovernanceCommandSurfaceAdapter {


    expose(
        observation:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandObservation

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandSurface {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_SURFACE",


            command:
                observation.command,


            status:
                observation.status,


            message:
                observation.message,


            auditReference:
                observation.auditId,


            displayedAt:
                observation.observedAt

        };

    }

}