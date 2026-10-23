/**
 * MysticOS Runtime Protocol Intelligence Consumer Governance Binding
 *
 * MCK-029A.5.26
 *
 * Binds consumer authorization observation
 * with governance state.
 *
 * MUST NOT:
 * - grant permissions
 * - execute consumers
 * - mutate runtime state
 * - override governance
 */


import type {
    RuntimeProtocolIntelligenceConsumerAuthorizationSurface
} from "./RuntimeProtocolIntelligenceConsumerAuthorizationSurface";



export interface RuntimeProtocolIntelligenceConsumerGovernanceBinding {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_BINDING";


    consumerId:
        string;


    governance:
        "ALIGNED"
        | "BLOCKED";


    authorization:
        "AUTHORIZED"
        | "UNAUTHORIZED";


    evidenceBased:
        boolean;


    boundAt:
        number;

}



export class RuntimeProtocolIntelligenceConsumerGovernanceBindingAdapter {


    bind(
        authorization:
            RuntimeProtocolIntelligenceConsumerAuthorizationSurface

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceBinding {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_BINDING",


            consumerId:
                authorization.consumerId,


            governance:
                authorization.authorization === "AUTHORIZED"
                    ? "ALIGNED"
                    : "BLOCKED",


            authorization:
                authorization.authorization,


            evidenceBased:
                true,


            boundAt:
                authorization.observedAt

        };

    }

}