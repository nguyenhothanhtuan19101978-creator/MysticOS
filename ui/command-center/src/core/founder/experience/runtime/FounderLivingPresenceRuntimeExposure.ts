/**
 * MCK-FOUNDER-DOMAIN-003.1.15
 *
 * Founder Living Presence Runtime Exposure
 */


import type {
    FounderLivingPresenceRuntimeContract
} from "./FounderLivingPresenceRuntimeContract";



export class FounderLivingPresenceRuntimeExposure {


    expose():

        FounderLivingPresenceRuntimeContract {


        return {


            founderId:

                "founder",


            active:

                true,


            presenceMode:

                "living",


            timestamp:

                Date.now()


        };


    }


}