/**
 * MCK-FOUNDER-DOMAIN-003.1.2
 *
 * Founder Experience Runtime
 *
 * Core runtime boundary.
 */


import type {

    FounderPresenceContract

}
from "../contracts/FounderPresenceContract";


import type {

    FounderExperienceState

}
from "../integration/FounderExperienceState";



export class FounderExperienceRuntime {


    private readonly presence:
        FounderPresenceContract;



    constructor(

        presence:

            FounderPresenceContract

    ){

        this.presence = presence;

    }



    getState():

        FounderExperienceState {


        return {


            presence:

                this.presence,


            awarenessAvailable:

                false,


            commandReady:

                true,


            sovereigntyConfirmed:

                true,


            timestamp:

                Date.now()

        };


    }


}