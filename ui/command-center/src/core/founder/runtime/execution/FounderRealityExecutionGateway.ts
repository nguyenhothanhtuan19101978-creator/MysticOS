/**
 * MCK-FOUNDER-DOMAIN-002.5
 *
 * Final bridge:
 *
 * Governance Decision
 *          ↓
 * Reality Runtime
 */


import {

    FounderRealityExecutionBinder

}
from "./FounderRealityExecutionBinder";


import type {

    RealityDecisionGovernanceResult

}
from "../../governance/protection/RealityDecisionGovernanceBoundary";



export class FounderRealityExecutionGateway {



    private binder:

        FounderRealityExecutionBinder;



    constructor(){


        this.binder =

            new FounderRealityExecutionBinder();


    }



    bind(

        decision:

            RealityDecisionGovernanceResult

    ){



        return this.binder.execute({


            intent:

                decision.intent,


            approved:

                decision.allowed,


            authority:

                "FOUNDER",


            timestamp:

                Date.now()


        });


    }


}