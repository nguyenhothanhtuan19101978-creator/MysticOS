/**
 * MCK-CONSCIOUSNESS-127.33
 *
 * THÁNH ĐIỆN Aura Visual Intelligence Layer
 *
 * Responsibility:
 *
 * - Presents THÁND ĐIỆN avatar consciousness surface
 * - Binds presence projection
 * - Renders aura visual intelligence layer
 *
 * Governance:
 *
 * - Presentation only
 * - No identity mutation
 * - No autonomous action
 * - No runtime ownership
 */


import type {
    CivilizationAvatarPresenceBinding
}
from "./CivilizationAvatarPresenceBinding";


import {
    ThanhDienAuraVisualIntelligenceSurface
}
from "./ThanhDienAuraVisualIntelligenceSurface";



export interface CivilizationAvatarPresenceProps {


    /**
     * Avatar presence binding.
     */
    readonly presence:
        CivilizationAvatarPresenceBinding;

}



/**
 * THÁNH ĐIỆN Avatar Presence Surface
 */
export function CivilizationAvatarPresence(
{
    presence
}: CivilizationAvatarPresenceProps
){


    const auraIntensity =
        presence.intensity <= 0
        ? "DORMANT"
        :
        presence.intensity < 0.25
        ? "LOW"
        :
        presence.intensity < 0.5
        ? "MEDIUM"
        :
        presence.intensity < 0.85
        ? "HIGH"
        :
        "TRANSCENDENT";



    return (

        <section
            data-testid="thanh-dien-avatar-presence"
            className="thanh-dien-avatar-presence"
        >


            <div
                className="thanh-dien-consciousness-aura"
                data-testid="thanh-dien-consciousness-aura"
            >


                <div
                    className="thanh-dien-aura-core"
                >

                    <h2>
                        THÁNH ĐIỆN
                    </h2>


                    <p>
                        Consciousness Aura
                    </p>


                </div>



                <div
                    className="thanh-dien-aura-state"
                >

                    <span>
                        Presence:
                    </span>


                    <strong>
                        {
                            presence.presenceMode
                        }
                    </strong>

                </div>



                <div
                    className="thanh-dien-aura-intensity"
                >

                    <span>
                        Intensity:
                    </span>


                    <strong>
                        {
                            presence.intensity
                        }
                    </strong>

                </div>



                <div
                    className="thanh-dien-aura-evolution"
                >

                    <span>
                        Evolution:
                    </span>


                    <strong>
                        {
                            presence.evolutionStage
                        }
                    </strong>

                </div>



                <ThanhDienAuraVisualIntelligenceSurface

                    aura={{

                        identityId:
                            presence.identityId,


                        visualMode:
                            presence.presenceMode,


                        intensity:
                            auraIntensity,


                        evolutionStage:
                            presence.evolutionStage,


                        active:
                            presence.intensity > 0,


                        createdAt:
                            new Date()
                            .toISOString()

                    }}

                />


            </div>


        </section>

    );

}