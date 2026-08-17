/**
 * MysticOS Founder Sanctum
 *
 * MCK-FOUNDER-SPACE-001.1
 *
 * Founder spatial composition surface.
 *
 * Boundary:
 *
 * Founder Identity
 *        |
 *        ↓
 * Founder Presence
 *        |
 *        ↓
 * Founder Space
 */


import {
    FounderGenesisMark
}
from "./FounderGenesisMark";


import {
    FounderPresence
}
from "./FounderPresence";




export function FounderSanctum(){


    return (

        <section
            className="founder-sanctum"
        >


            <FounderGenesisMark />


            <FounderPresence />


        </section>

    );


}