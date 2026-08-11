import type {
    StrategicAwarenessEvolutionAuthorizationContract
}
from "./StrategicAwarenessEvolutionAuthorizationContract";


import type {
    StrategicAwarenessEvolutionAuthorizationContext
}
from "./StrategicAwarenessEvolutionAuthorizationContext";


import type {
    StrategicAwarenessEvolutionAuthorizationDecision
}
from "./StrategicAwarenessEvolutionAuthorizationDecision";


export class StrategicAwarenessEvolutionAuthorizationAdapter
implements StrategicAwarenessEvolutionAuthorizationContract {


    authorize(
        context:
            StrategicAwarenessEvolutionAuthorizationContext
    ):
        StrategicAwarenessEvolutionAuthorizationDecision {


        const authorized =

            context.reviewStatus === "VALID"
            &&
            context.governanceEvidence.length > 0;



        return {

            decisionId:
                "evolution-authorization-001",

            status:
                authorized
                    ? "AUTHORIZED"
                    : "DENIED",

            requiresActivation:
                true

        };

    }

}
