import type {
    ReactNode
} from "react";


import {
    MysticRealitySurface
}
from "./MysticRealitySurface";



interface Props {

    children:ReactNode;

}



export function MysticOSRealityEngine({

    children

}:Props){


    return (

        <MysticRealitySurface>

            {children}

        </MysticRealitySurface>

    );


}
