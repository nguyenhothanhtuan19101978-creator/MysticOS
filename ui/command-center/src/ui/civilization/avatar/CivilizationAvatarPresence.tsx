/**
 * MCK-CONSCIOUSNESS-127.31
 *
 * THÁNH ĐIỆN Avatar Identity Resonance Binding
 *
 * Responsibility:
 * Render civilization avatar presence surface.
 *
 * Governance:
 *
 * - Presentation only
 * - No identity mutation
 * - No runtime authority
 * - No domain state mutation
 */


import {
    bindThanhDienAvatarIdentity
}
from "./ThanhDienAvatarIdentityBinding";


import type {
    CivilizationAvatarPresenceBinding
}
from "./CivilizationAvatarPresenceBinding";



export interface CivilizationAvatarPresenceProps {

    readonly presence:
        CivilizationAvatarPresenceBinding;

}



export function CivilizationAvatarPresence(
{
    presence
}: CivilizationAvatarPresenceProps
){


    const identity =
        bindThanhDienAvatarIdentity();



    return (

        <section

            data-testid="civilization-avatar-presence"

            className="civilization-avatar-presence"

        >


            <div
                className="thanh-dien-avatar-identity"
            >

                <h2>
                    {identity.identityName}
                </h2>


                <p>
                    {identity.resonanceLabel}
                </p>


                <span>
                    {identity.identityTitle}
                </span>

            </div>



            <div
                className="avatar-presence-state"
            >

                <h3>
                    Avatar Presence
                </h3>


                <p>
                    Mode:
                    {" "}
                    {presence.presenceMode}
                </p>


                <p>
                    Intensity:
                    {" "}
                    {presence.intensity}
                </p>


                <p>
                    Evolution:
                    {" "}
                    {presence.evolutionStage}
                </p>


            </div>



        </section>

    );

}