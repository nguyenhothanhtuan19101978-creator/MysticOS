import type {

    ReactNode

}
from "react";


import type {

    TempleEnvironmentContract

}
from "../contracts/TempleEnvironmentContract";



interface Props {


    environment:

        TempleEnvironmentContract;



    children:

        ReactNode;

}



export function TempleEnvironmentSurface({

    environment,

    children

}:Props){



    if(!environment.enabled){

        return null;

    }



    return (

        <div


            data-environment-state={

                environment.state

            }


            style={{


                position:

                    "relative",



                width:

                    "100%",



                height:

                    "100%",



                filter:

                    `brightness(${environment.brightness})`,



                transition:

                    "filter 1000ms ease"

            }}

        >

            {children}


        </div>

    );

}