/**
 * MCK-FOUNDER-DOMAIN-003.1.1
 *
 * Founder Experience State
 *
 * Uses core contracts only.
 */


import type {

    FounderPresenceContract

}
from "../contracts/FounderPresenceContract";



export interface FounderExperienceState {


    presence:

        FounderPresenceContract;



    awarenessAvailable:

        boolean;



    commandReady:

        boolean;



    sovereigntyConfirmed:

        boolean;



    timestamp:

        number;


}