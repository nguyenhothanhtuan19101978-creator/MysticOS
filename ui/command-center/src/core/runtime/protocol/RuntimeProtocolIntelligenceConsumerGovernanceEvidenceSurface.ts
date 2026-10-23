/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Evidence Surface
 *
 * MCK-029A.5.28
 *
 * Exposes governance registry evidence
 * for Intelligence Consumer observation.
 *
 * MUST NOT:
 * - create governance decisions
 * - grant permissions
 * - execute consumers
 * - mutate runtime state
 */


import type {
    RuntimeProtocolIntelligenceConsumerGovernanceRegistryState
} from "./RuntimeProtocolIntelligenceConsumerGovernanceRegistry";



export interface RuntimeProtocolIntelligenceConsumerGovernanceEvidence {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_EVIDENCE_SURFACE";


    evidenceId:
        string;


    alignedConsumers:
        number;


    blockedConsumers:
        number;


    totalConsumers:
        number;


    generatedAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerGovernanceEvidenceSurfaceAdapter {


    expose(
        registry:
            RuntimeProtocolIntelligenceConsumerGovernanceRegistryState

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceEvidence {


        const aligned =
            registry.bindings.filter(
                binding =>
                    binding.governance === "ALIGNED"
            ).length;


        const blocked =
            registry.bindings.filter(
                binding =>
                    binding.governance === "BLOCKED"
            ).length;



        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_EVIDENCE_SURFACE",


            evidenceId:
                `governance-evidence-${registry.updatedAt}`,


            alignedConsumers:
                aligned,


            blockedConsumers:
                blocked,


            totalConsumers:
                registry.bindings.length,


            generatedAt:
                registry.updatedAt

        };

    }

}