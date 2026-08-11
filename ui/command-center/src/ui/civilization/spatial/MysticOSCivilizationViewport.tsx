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

export function MysticOSCivilizationViewport(){


    return (

        <section
            data-testid="mysticos-civilization-viewport"
            className="mysticos-civilization-viewport"
        >

            <CivilizationAtmosphereLayer />


            <CivilizationWorldCanvas />
            <CivilizationAtmosphereLayer />

<CivilizationMemoryRiver />

<CivilizationWorldCanvas />
<CivilizationAtmosphereLayer />

<CivilizationMemoryRiver />

<CivilizationEvolutionTimeline />

<CivilizationWorldCanvas />

<CivilizationAtmosphereLayer />

<CivilizationMemoryRiver />

<CivilizationEvolutionTimeline />

<CivilizationIntelligenceConstellation />

<CivilizationWorldCanvas />


        </section>

    );


}
