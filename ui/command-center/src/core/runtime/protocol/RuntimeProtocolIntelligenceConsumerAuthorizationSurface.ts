/**
 * MysticOS Runtime Protocol Intelligence Consumer Authorization Surface
 *
 * MCK-029A.5.25
 *
 * Exposes consumer authorization state
 * for observation purposes.
 *
 * MUST NOT:
 * - grant permissions
 * - execute operations
 * - mutate runtime state
 * - modify governance decisions
 */


import type {
    RuntimeProtocolIntelligenceConsumerAccessDecision
} from "./RuntimeProtocolIntelligenceConsumerAccessLayer";



export interface RuntimeProtocolIntelligenceConsumerAuthorizationSurface {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_AUTHORIZATION_SURFACE";


    consumerId:
        string;


    authorization:
        "AUTHORIZED"
        | "UNAUTHORIZED";


    permission:
        "READ_ONLY";


    observedAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerAuthorizationSurfaceAdapter {


    expose(
        decision:
            RuntimeProtocolIntelligenceConsumerAccessDecision

    ):
        RuntimeProtocolIntelligenceConsumerAuthorizationSurface {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_AUTHORIZATION_SURFACE",


            consumerId:
                decision.consumerId,


            authorization:
                decision.access === "GRANTED"
                    ? "AUTHORIZED"
                    : "UNAUTHORIZED",


            permission:
                decision.permission,


            observedAt:
                decision.evaluatedAt

        };

    }

}