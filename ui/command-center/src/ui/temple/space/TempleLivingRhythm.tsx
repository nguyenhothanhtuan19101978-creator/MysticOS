import type {

    ReactNode

}
from "react";


import type {

    TempleLivingRhythmContract

}
from "../contracts/TempleLivingRhythmContract";



interface Props {


    rhythm:

        TempleLivingRhythmContract;



    children:

        ReactNode;

}



export function TempleLivingRhythm({

    rhythm,

    children

}:Props){



    if(!rhythm.enabled){

        return null;

    }



    return (

        <div


            data-rhythm={

                rhythm.mode

            }


            style={{


                animation:

                rhythm.mode === "BREATH"

                ?

                `temple-breath ${rhythm.speed}ms ease-in-out infinite`

                :

                "none",



                opacity:

                    1 - rhythm.intensity

            }}

        >

            {children}


        </div>

    );

}