/**
 * MysticOS Runtime Protocol Intelligence Consumer Governance Registry
 *
 * MCK-029A.5.27
 *
 * Maintains governance binding registry
 * for Intelligence Consumers.
 *
 * MUST NOT:
 * - grant permissions
 * - execute consumers
 * - mutate runtime state
 * - override governance
 */


import type {
    RuntimeProtocolIntelligenceConsumerGovernanceBinding
} from "./RuntimeProtocolIntelligenceConsumerGovernanceBinding";



export interface RuntimeProtocolIntelligenceConsumerGovernanceRegistration {


    id:
        string;


    consumerId:
        string;


    governance:
        "ALIGNED"
        | "BLOCKED";


    registeredAt:
        number;

}



export interface RuntimeProtocolIntelligenceConsumerGovernanceRegistryState {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_REGISTRY";


    bindings:
        RuntimeProtocolIntelligenceConsumerGovernanceRegistration[];


    updatedAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerGovernanceRegistry {


    register(
        binding:
            RuntimeProtocolIntelligenceConsumerGovernanceBinding

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceRegistration {


        return {

            id:
                `governance-${binding.consumerId}`,

            consumerId:
                binding.consumerId,

            governance:
                binding.governance,

            registeredAt:
                binding.boundAt

        };

    }



    snapshot(
        registrations:
            RuntimeProtocolIntelligenceConsumerGovernanceRegistration[]

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceRegistryState {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_REGISTRY",

            bindings:
                registrations,

            updatedAt:
                Date.now()

        };

    }

}