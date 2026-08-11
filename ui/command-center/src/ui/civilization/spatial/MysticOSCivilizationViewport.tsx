import {
CivilizationAtmosphereLayer
}
from "./CivilizationAtmosphereLayer";


import {
CivilizationWorldCanvas
}
from "./CivilizationWorldCanvas";



export function MysticOSCivilizationViewport(){


    return (

        <section
            data-testid="mysticos-civilization-viewport"
            className="mysticos-civilization-viewport"
        >

            <CivilizationAtmosphereLayer />


            <CivilizationWorldCanvas />


        </section>

    );


}
