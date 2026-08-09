import type {

    ReactNode

}
from "react";


import type {

    TempleIdentityCompositionContract

}
from "../contracts/TempleIdentityCompositionContract";



interface Props {


    identity:

        TempleIdentityCompositionContract;



    children:

        ReactNode;

}



export function TempleIdentityComposition({

    identity,

    children

}:Props){



    if(!identity.enabled){

        return null;

    }



    return (

        <div


            data-temple-identity={
                identity.id
            }



            style={{


                position:

                    "relative",



                width:

                    "100%",



                height:

                    "100%",



                opacity:

                    identity.harmony

            }}


        >

            {children}

        </div>

    );

}