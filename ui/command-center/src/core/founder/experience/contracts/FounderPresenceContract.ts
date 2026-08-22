/**
 * MCK-FOUNDER-DOMAIN-003.1.1
 *
 * Founder Presence Contract Boundary
 *
 * Core definition of Founder presence.
 * UI must adapt to this contract.
 */


export interface FounderPresenceContract {


    founderId:

        string;



    active:

        boolean;



    presenceMode:

        string;



    timestamp:

        number;

}