/**
 * MCK-FOUNDER-DOMAIN-003.1.1
 *
 * Founder Presence Adapter
 *
 * Converts UI presence state
 * into core founder contract.
 */


import type {

    FounderPresenceContract

}
from "../contracts/FounderPresenceContract";



export interface FounderPresenceRuntimeState {


    active:

        boolean;


    identity:

        string;


    presence:

        string;

}



export class FounderPresenceAdapter {


    adapt(

        state:

            FounderPresenceRuntimeState

    ):

        FounderPresenceContract {


        return {


            founderId:

                state.identity,



            active:

                state.active,



            presenceMode:

                state.presence,



            timestamp:

                Date.now()


        };


    }


}