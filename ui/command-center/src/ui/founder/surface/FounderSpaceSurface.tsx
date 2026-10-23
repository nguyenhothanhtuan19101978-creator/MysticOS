import type {

    ReactNode

}
from "react";


import type {

    FounderSpaceContract

}
from "../contracts/FounderSpaceContract";



interface Props {


    space:

        FounderSpaceContract;



    children:

        ReactNode;

}



export function FounderSpaceSurface({

    space,

    children

}: Props){



    if(!space.enabled){

        return null;

    }



    return (

        <section


            data-founder-space={

                space.mode

            }


            style={{


                position:

                    "relative",



                width:

                    "100%",



                minHeight:

                    "100%",



                padding:

                    "24px",



                border:

                    "1px solid rgba(255,215,0,0.5)",



                borderRadius:

                    "20px"

            }}

        >


            {children}


        </section>

    );

}