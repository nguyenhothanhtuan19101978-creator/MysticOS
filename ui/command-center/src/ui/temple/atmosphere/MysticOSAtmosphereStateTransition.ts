import type {
    TempleAtmosphereMode
}
from "../contracts/TempleAtmosphereContract";


import type {
    TempleDynamicLightMode
}
from "../contracts/TempleDynamicLightContract";


import type {
    MysticOSPresenceAuraMode
}
from "../contracts/MysticOSPresenceAuraContract";



export type MysticOSAtmosphereSourceState =

    | "DORMANT"

    | "AWARE"

    | "PRESENT"

    | "ACTIVE"

    | "FOCUSED"

    | "RESPONDING";



export interface MysticOSAtmosphereTransition {


    atmosphereMode:

        TempleAtmosphereMode;



    lightMode:

        TempleDynamicLightMode;



    auraMode:

        MysticOSPresenceAuraMode;



    intensity:

        number;

}



export function mapMysticOSAtmosphereState(

    state:

        MysticOSAtmosphereSourceState

):

MysticOSAtmosphereTransition {



    switch (state) {



        case "RESPONDING":

            return {


                atmosphereMode:

                    "AWAKENED",



                lightMode:

                    "AWAKENED",



                auraMode:

                    "ENGAGED",



                intensity:

                    1

            };





        case "FOCUSED":

            return {


                atmosphereMode:

                    "AWAKENED",



                lightMode:

                    "FOCUSED",



                auraMode:

                    "FOCUSED",



                intensity:

                    0.8

            };





        case "ACTIVE":

            return {


                atmosphereMode:

                    "ACTIVE",



                lightMode:

                    "FOCUSED",



                auraMode:

                    "FOCUSED",



                intensity:

                    0.7

            };





        case "PRESENT":

            return {


                atmosphereMode:

                    "ACTIVE",



                lightMode:

                    "AMBIENT",



                auraMode:

                    "CALM",



                intensity:

                    0.65

            };





        case "AWARE":

            return {


                atmosphereMode:

                    "ACTIVE",



                lightMode:

                    "AMBIENT",



                auraMode:

                    "CALM",



                intensity:

                    0.55

            };





        case "DORMANT":
            // falls through
        default:

            return {


                atmosphereMode:

                    "CALM",



                lightMode:

                    "AMBIENT",



                auraMode:

                    "CALM",



                intensity:

                    0.35

            };

    }

}