import type {
    StrategicAwarenessEvolutionActivationContract
}
from "./StrategicAwarenessEvolutionActivationContract";


import type {
    StrategicAwarenessEvolutionActivationContext
}
from "./StrategicAwarenessEvolutionActivationContext";


import type {
    StrategicAwarenessEvolutionActivationResult
}
from "./StrategicAwarenessEvolutionActivationResult";


export class StrategicAwarenessEvolutionActivationAdapter
implements StrategicAwarenessEvolutionActivationContract {


    activate(
        context:
            StrategicAwarenessEvolutionActivationContext
    ):
        StrategicAwarenessEvolutionActivationResult {


        const allowed =

            context.authorizationStatus === "AUTHORIZED"
            &&
            context.activationEvidence.length > 0;



        return {

            activationId:
                "evolution-activation-001",

            status:
                allowed
                    ? "ACTIVATED"
                    : "BLOCKED",

            constitutionMutationAllowed:
                false

        };

    }

}
