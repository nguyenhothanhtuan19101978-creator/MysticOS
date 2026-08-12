/**
 * MCK-CONSCIOUSNESS-127.32
 *
 * THÁNH ĐIỆN Consciousness Aura
 *
 * Responsibility:
 *
 * - Presents THÁNH ĐIỆN avatar consciousness surface
 * - Renders identity aura presentation
 *
 * Governance:
 *
 * - Presentation only
 * - No identity mutation
 * - No autonomous action
 */


import type {
    CivilizationAvatarPresenceBinding
}
from "./CivilizationAvatarPresenceBinding";



export interface CivilizationAvatarPresenceProps {

    /**
     * Avatar presence binding.
     */
    readonly presence:
        CivilizationAvatarPresenceBinding;

}



/**
 * THÁNH ĐIỆN Consciousness Aura Surface
 */
export function CivilizationAvatarPresence(
{
    presence
}: CivilizationAvatarPresenceProps
){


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



            </div>


        </section>

    );

}