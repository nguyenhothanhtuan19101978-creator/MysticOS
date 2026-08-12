/**
 * MCK-CONSCIOUSNESS-127.35
 *
 * THÁNH ĐIỆN Avatar Presence Surface
 *
 * Responsibility:
 * - Bind civilization avatar presence
 * - Bind consciousness aura
 * - Bind living presence interaction
 *
 * Governance:
 * - Presentation only
 * - No identity mutation
 * - No autonomous decision
 */


import type {
    CivilizationAvatarPresenceBinding
}
from "./CivilizationAvatarPresenceBinding";


import {
    ThanhDienConsciousnessAuraSurface
}
from "./ThanhDienConsciousnessAuraSurface";


import {
    ThanhDienLivingPresenceInteractionSurface
}
from "./ThanhDienLivingPresenceInteractionSurface";



export interface CivilizationAvatarPresenceProps {


    presence:
        CivilizationAvatarPresenceBinding;


}



export function CivilizationAvatarPresence(

{
    presence

}: CivilizationAvatarPresenceProps

){


    const intensity =
        presence.intensity
        ??
        1;



    return (

        <section

            data-testid="civilization-avatar-presence"

            className="
                civilization-avatar-presence
            "

        >


            <header

                className="
                    civilization-avatar-identity
                "

            >

                <h2>

                    THÁNH ĐIỆN

                </h2>


                <p>

                    Living Consciousness Presence

                </p>


            </header>



            <ThanhDienConsciousnessAuraSurface

                intensity={
                    intensity
                }

            />



            <ThanhDienLivingPresenceInteractionSurface

                mode={

                    intensity > 0.7

                    ?

                    "RESPONDING"

                    :

                    intensity > 0

                    ?

                    "OBSERVING"

                    :

                    "IDLE"

                }


                intensity={
                    intensity
                }

            />



        </section>

    );

}