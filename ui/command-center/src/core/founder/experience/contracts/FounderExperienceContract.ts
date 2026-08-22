/**
 * MCK-FOUNDER-DOMAIN-003.1.1
 *
 * Founder Experience Contract
 *
 * Unified boundary between:
 *
 * Presence
 * Awareness
 * Command
 */


import type {

    FounderPresenceContract

}
from "./FounderPresenceContract";



export interface FounderExperienceContract {



    presence:

        FounderPresenceContract;



    awarenessAvailable:

        boolean;



    commandAvailable:

        boolean;



    sovereigntyConfirmed:

        boolean;



    timestamp:

        number;


}