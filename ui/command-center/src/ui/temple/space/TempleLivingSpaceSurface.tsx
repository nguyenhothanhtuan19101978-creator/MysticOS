import type {

    ReactNode

}
from "react";


import type {

    TempleLivingSpaceContract

}
from "../contracts/TempleLivingSpaceContract";



interface Props {


    living:

        TempleLivingSpaceContract;



    children:

        ReactNode;

}



export function TempleLivingSpaceSurface({

    living,

    children

}:Props){



    if(!living.enabled){

        return null;

    }



    return (

        <div


            data-living-space={

                living.id

            }



            data-state={

                living.state

            }



            style={{


                position:

                    "relative",



                width:

                    "100%",



                height:

                    "100%",



                transition:

                    "all 800ms ease",



                opacity:

                    0.8 + living.intensity * 0.2

            }}

        >

            {children}


        </div>

    );

}

