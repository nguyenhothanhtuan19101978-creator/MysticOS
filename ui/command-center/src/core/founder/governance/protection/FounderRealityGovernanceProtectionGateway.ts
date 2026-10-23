/**
 * MCK-FOUNDER-DOMAIN-002.4
 *
 * Founder Reality Governance Protection Gateway
 *
 * Final protection gate before Reality.
 */


import {

    FounderIntentProtectionLayer

}
from "./FounderIntentProtectionLayer";


import {

    RealityDecisionGovernanceBoundary

}
from "./RealityDecisionGovernanceBoundary";


import type {

    MysticBrainIntentRecord

}
from "../../intent/FounderMysticBrainIntentGateway";



export class FounderRealityGovernanceProtectionGateway {



    private protection:

        FounderIntentProtectionLayer;



    private boundary:

        RealityDecisionGovernanceBoundary;



    constructor(){


        this.protection =

            new FounderIntentProtectionLayer();



        this.boundary =

            new RealityDecisionGovernanceBoundary();


    }



    evaluate(

        intent:

            MysticBrainIntentRecord

    ){


        const protectedIntent =

            this.protection.protect(

                intent

            );



        return this.boundary.evaluate(

            protectedIntent

        );


    }


}