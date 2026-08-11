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


        </section>

    );


}
