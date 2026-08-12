import type {
    ReactNode
}
from "react";


import type {
    MysticOSSpatialCompositionContract
}
from "../contracts/MysticOSSpatialCompositionContract";



interface Props {

    composition:

        MysticOSSpatialCompositionContract;


    children:

        ReactNode;

}



export function MysticOSSpatialComposition({

    composition,

    children

}: Props) {


    if (!composition.active) {

        return null;

    }



    return (

        <section


            data-spatial-id={

                composition.id

            }


            data-spatial-active={

                composition.active

            }


            data-spatial-zone={

                composition.zone.id

            }


            data-spatial-anchor={

                composition.anchor.id

            }


            style={{


                position:

                    "relative",


                display:

                    "flex",


                flex:

                    "1",


                width:

                    "100%",


                height:

                    "100%",


                minHeight:

                    0,


                overflow:

                    "hidden"


            }}


        >


            {children}


        </section>

    );

}