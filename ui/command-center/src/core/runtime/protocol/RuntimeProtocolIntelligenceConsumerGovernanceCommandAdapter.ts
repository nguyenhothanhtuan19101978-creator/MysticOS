/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Adapter
 *
 * MCK-029A.5.31
 *
 * Adapts governance audit surface
 * into command observation data.
 *
 * MUST NOT:
 * - execute commands
 * - create decisions
 * - grant permissions
 * - mutate runtime state
 */


import type {
    RuntimeProtocolIntelligenceConsumerGovernanceAuditSurface
} from "./RuntimeProtocolIntelligenceConsumerGovernanceAuditSurface";



export interface RuntimeProtocolIntelligenceConsumerGovernanceCommandObservation {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_ADAPTER";


    command:
        "OBSERVE_CONSUMER_GOVERNANCE";


    auditId:
        string;


    status:
        "HEALTHY"
        | "WARNING"
        | "CRITICAL";


    message:
        string;


    observedAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerGovernanceCommandAdapter {


    adapt(
        surface:
            RuntimeProtocolIntelligenceConsumerGovernanceAuditSurface

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandObservation {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_ADAPTER",


            command:
                "OBSERVE_CONSUMER_GOVERNANCE",


            auditId:
                surface.auditId,


            status:
                surface.status,


            message:
                surface.observation,


            observedAt:
                surface.observedAt

        };

    }

}