/**
 * MCK-CONSCIOUSNESS-127.13
 *
 * MysticOS Living Intelligence Avatar
 *
 * Responsibility:
 * Civilization avatar UI composition.
 *
 * Governance:
 *
 * - UI observation only
 * - No runtime creation
 * - No domain mutation
 */


import {
    IntelligenceCoreNode
}
from "./IntelligenceCoreNode";


import {
    IntelligencePresenceAura
}
from "./IntelligencePresenceAura";


import {
    CivilizationAvatarPresence
}
from "./CivilizationAvatarPresence";


import type {
    CivilizationAvatarPresenceBinding
}
from "./CivilizationAvatarPresenceBinding";


interface Props {

    readonly presence?:
        CivilizationAvatarPresenceBinding;

}



const defaultPresence:
    CivilizationAvatarPresenceBinding =
{

    identityId:
        "unknown",

    presenceMode:
        "DORMANT",

    intensity:
        0,

    evolutionStage:
        "INITIAL",

    visible:
        false

};



export function MysticOSLivingIntelligenceAvatar(
props?: Props
) {


    const presence =
        props?.presence
        ??
        defaultPresence;



    return (

        <section
            data-testid="living-intelligence-avatar"
        >

            <IntelligenceCoreNode />


            <IntelligencePresenceAura />


            <CivilizationAvatarPresence
                presence={presence}
            />


        </section>

    );

}