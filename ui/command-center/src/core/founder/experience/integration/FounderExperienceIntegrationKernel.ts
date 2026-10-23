/**
 * MCK-FOUNDER-DOMAIN-003.1.2
 *
 * Founder Experience Integration Kernel
 */

import {
    FounderExperienceRuntime
}
from "../runtime/FounderExperienceRuntime";


import type {
    FounderPresenceContract
}
from "../contracts/FounderPresenceContract";



export class FounderExperienceIntegrationKernel {


    private readonly runtime:
        FounderExperienceRuntime;



    constructor(

        presence:

            FounderPresenceContract

    ){


        this.runtime =

            new FounderExperienceRuntime(

                presence

            );

    }



    getState(){


        return this.runtime.getState();


    }


}