/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Audit Surface
 *
 * MCK-029A.5.30
 *
 * Exposes governance audit observations
 * for Command Center observation.
 *
 * MUST NOT:
 * - create governance decisions
 * - grant permissions
 * - execute consumers
 * - mutate runtime state
 */


import type {
    RuntimeProtocolIntelligenceConsumerGovernanceAuditRecord
} from "./RuntimeProtocolIntelligenceConsumerGovernanceAuditLayer";



export interface RuntimeProtocolIntelligenceConsumerGovernanceAuditSurface {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_AUDIT_SURFACE";


    auditId:
        string;


    status:
        "HEALTHY"
        | "WARNING"
        | "CRITICAL";


    observation:
        string;


    evidenceReference:
        string;


    observedAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerGovernanceAuditSurfaceAdapter {


    expose(
        audit:
            RuntimeProtocolIntelligenceConsumerGovernanceAuditRecord

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceAuditSurface {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_AUDIT_SURFACE",


            auditId:
                audit.auditId,


            status:
                audit.status,


            observation:
                audit.summary,


            evidenceReference:
                audit.evidenceId,


            observedAt:
                audit.generatedAt

        };

    }

}