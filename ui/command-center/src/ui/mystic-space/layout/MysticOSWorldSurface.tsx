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

                width:
                    "100%",

                minHeight:
                    "100vh",

                overflow:
                    "auto",

                position:
                    "relative",

                display:
                    "flex",

                flexDirection:
                    "column",

                boxSizing:
                    "border-box"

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