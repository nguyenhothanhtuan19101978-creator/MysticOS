import type {

    ReactNode

}
from "react";


import type {

    TempleSpatialExpansionContract

}
from "../contracts/TempleSpatialExpansionContract";



interface Props {


    expansion:

        TempleSpatialExpansionContract;



    children:

        ReactNode;

}



export function TempleSpatialExpansion({

    expansion,

    children

}:Props){



    if(!expansion.enabled){

        return null;

    }



    return (

        <section


            data-temple-space={

                expansion.zone

            }


            style={{


                position:

                    "relative",



                width:

                    "100%",



                height:

                    "100%",



                overflow:

                    "hidden"

            }}

        >

            {children}


        </section>

    );

}

