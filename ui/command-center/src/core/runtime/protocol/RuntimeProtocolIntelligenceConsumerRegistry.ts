/**
 * MysticOS Runtime Protocol Intelligence Consumer Registry
 *
 * MCK-029A.5.23
 *
 * Maintains registry metadata for
 * Runtime Protocol Intelligence consumers.
 *
 * MUST NOT:
 * - execute consumers
 * - mutate runtime state
 * - modify governance decisions
 */


import type {
    RuntimeProtocolIntelligenceConsumerView
} from "./RuntimeProtocolIntelligenceConsumerGateway";



export interface RuntimeProtocolIntelligenceConsumerRegistration {

    id:
        string;


    consumer:
        string;


    registeredAt:
        number;


    access:
        "READ_ONLY";

}



export interface RuntimeProtocolIntelligenceConsumerRegistryState {

    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_REGISTRY";


    consumers:
        RuntimeProtocolIntelligenceConsumerRegistration[];


    updatedAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerRegistry {


    register(
        consumer:
            RuntimeProtocolIntelligenceConsumerView

    ):
        RuntimeProtocolIntelligenceConsumerRegistration {


        return {

            id:
                `consumer-${consumer.evidenceId}`,

            consumer:
                consumer.module,

            registeredAt:
                consumer.availableAt,

            access:
                "READ_ONLY"

        };

    }



    snapshot(
        registrations:
            RuntimeProtocolIntelligenceConsumerRegistration[]

    ):
        RuntimeProtocolIntelligenceConsumerRegistryState {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_REGISTRY",

            consumers:
                registrations,

            updatedAt:
                Date.now()

        };

    }

}