import type {

    ReactNode

}
from "react";


import type {

    TempleHarmonyContract

}
from "../contracts/TempleHarmonyContract";



interface Props {


    harmony:

        TempleHarmonyContract;



    children:

        ReactNode;

}



export function TempleHarmonySurface({

    harmony,

    children

}: Props){



    if(!harmony.enabled){

        return null;

    }



    const harmonyOpacity =

        (

            harmony.environmentWeight +

            harmony.rhythmWeight +

            harmony.atmosphereWeight

        ) / 3;



    return (

        <div


            data-harmony-level={

                harmony.level

            }


            style={{


                opacity:

                    0.8 +

                    harmonyOpacity * 0.2,



                transition:

                    "opacity 1000ms ease"

            }}

        >

            {children}


        </div>

    );

}