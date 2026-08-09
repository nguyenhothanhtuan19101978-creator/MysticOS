import type {

    ReactNode

}
from "react";


import type {

    MysticOSSpatialCompositionContract

}
from "../contracts/MysticOSSpatialCompositionContract";


import {

    MysticOSSpatialZone

}
from "./MysticOSSpatialZone";


import {

    MysticOSSpaceAnchor

}
from "./MysticOSSpaceAnchor";



interface Props {


    composition:

        MysticOSSpatialCompositionContract;



    children:

        ReactNode;


}



export function MysticOSSpatialComposition({

    composition,

    children

}:Props){



    return (


        <MysticOSSpatialZone


            zone={
                composition.zone
            }


        >


            <MysticOSSpaceAnchor


                anchor={
                    composition.anchor
                }


            >


                {children}


            </MysticOSSpaceAnchor>


        </MysticOSSpatialZone>


    );


}