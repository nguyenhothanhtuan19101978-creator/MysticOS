import {
    RuntimeProtocolConstitutionGuard
}
from "../../../core/constitution/runtime/RuntimeProtocolConstitutionGuard";


import type {
    RuntimeProtocolRequest
}
from "../../../core/runtime/protocol/RuntimeProtocolRequest";


export interface ConstitutionRuntimeState {

    state:
        string;

}



export class DefaultConstitutionRuntimeBridge {


    private readonly guard:
        RuntimeProtocolConstitutionGuard;



    constructor() {

        this.guard =
            new RuntimeProtocolConstitutionGuard();

    }



    getState():
    ConstitutionRuntimeState {


        const request:
            RuntimeProtocolRequest = {


            id:
                "MCK-UI-REALITY-007.7-CONSTITUTION-CHECK",


            operation:
                "GOVERNANCE_CHECK",


            source:
                "MysticCommandSurface",


            createdAt:
                Date.now()

        };



        const decision =
            this.guard.evaluate(
                request
            );



        return {


            state:

                decision.status === "ALLOWED"

                ?

                "CONSTITUTION_ALLOWED"

                :

                "CONSTITUTION_DENIED"


        };


    }


}