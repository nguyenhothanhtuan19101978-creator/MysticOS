import type {
    ReactNode
} from "react";
import {
    MysticOSSpatialRegion
}
from "./MysticOSSpatialRegion";

interface Props {

    children:ReactNode;

}


export function MysticOSWorldSurface({

    children

}:Props){

    return (

        <div

            data-mysticos-world-surface="true"

            style={{

                width:"100%",

                height:"100vh",

                overflow:"hidden",

                position:"relative",

                display:"flex",

                flexDirection:"column"

            }}

        >

            <MysticOSSpatialRegion

                id="main"

            >

                {children}

            </MysticOSSpatialRegion>

        </div>

    );

}