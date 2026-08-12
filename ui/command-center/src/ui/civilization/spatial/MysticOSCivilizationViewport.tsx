/**
 * MCK-CONSCIOUSNESS-127.23
 *
 * MysticOS Civilization Viewport
 *
 * Civilization Avatar Presence Activation
 *
 * Governance:
 *
 * - UI composition only
 * - No domain mutation
 * - No runtime ownership
 */


import {
    CivilizationAtmosphereLayer
}
from "./CivilizationAtmosphereLayer";


import {
    CivilizationWorldCanvas
}
from "./CivilizationWorldCanvas";


import {
    CivilizationMemoryRiver
}
from "../memory/CivilizationMemoryRiver";


import {
    CivilizationEvolutionTimeline
}
from "../evolution/CivilizationEvolutionTimeline";


import {
    CivilizationIntelligenceConstellation
}
from "../intelligence/CivilizationIntelligenceConstellation";


import {
    CivilizationAwarenessPulse
}
from "../awareness/CivilizationAwarenessPulse";


import {
    FounderGenesisSeal
}
from "../identity/FounderGenesisSeal";


import {
    CivilizationNeuralField
}
from "../neural/CivilizationNeuralField";


import {
    CivilizationCommandNexus
}
from "../command/CivilizationCommandNexus";


import {
    MysticOSLivingIntelligenceAvatar
}
from "../avatar/MysticOSLivingIntelligenceAvatar";



import type {
    CivilizationAvatarPresenceBinding
}
from "../avatar/CivilizationAvatarPresenceBinding";

import {
    ThanhDienIdentitySurface
}
from "../identity/ThanhDienIdentitySurface";

const defaultAvatarPresence:
    CivilizationAvatarPresenceBinding =
{

    identityId:
        "thanh-dien",


    presenceMode:
        "ACTIVE",


    intensity:
        0.75,


    evolutionStage:
        "ADVANCED",


    visible:
        true

};



export function MysticOSCivilizationViewport(){


    return (

        <section
            data-testid="mysticos-civilization-viewport"
            className="mysticos-civilization-viewport"
        >
            <ThanhDienIdentitySurface />

            <CivilizationAtmosphereLayer />


            <CivilizationWorldCanvas />


            <CivilizationMemoryRiver />


            <CivilizationEvolutionTimeline />


            <CivilizationIntelligenceConstellation />


            <CivilizationCommandNexus />


            <MysticOSLivingIntelligenceAvatar
                presence={
                    defaultAvatarPresence
                }
            />


            <FounderGenesisSeal />


            <CivilizationNeuralField />


            <CivilizationAwarenessPulse />


        </section>

    );

}