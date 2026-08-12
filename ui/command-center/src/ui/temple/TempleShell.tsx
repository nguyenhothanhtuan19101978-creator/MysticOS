
import type {
    ReactNode
}
from "react";


import {
    TempleAtmosphere
}
from "./TempleAtmosphere";


import {
    TempleDepthLayer
}
from "./TempleDepthLayer";


import {
    TempleSymbolLayer
}
from "./TempleSymbolLayer";

import {
    TempleInteractionLayer
}
from "./TempleInteractionLayer";

interface TempleShellProps {

    children: ReactNode;

}



export function TempleShell(
{
    children
}: TempleShellProps
){

    return (

        <main

            style={{

                height: "100vh",

                width: "100%",


                display: "flex",


                flexDirection: "column",


                


                background:
                `
                radial-gradient(
                    circle at center,
                    #18204a 0%,
                    #050816 45%,
                    #02030a 100%
                )
                `,


                color: "#FFFFFF",


                overflow: "hidden",


                position: "relative"

            }}

        >


            {/* 🌌 Thánh Điện Atmosphere */}

            <TempleAtmosphere />



            {/* 🌑 Spatial Depth Layer */}

            <TempleDepthLayer />



            {/* ✦ Symbolic Language Layer */}

            <TempleSymbolLayer />



            {/* 🏛 Temple Content */}

            <TempleInteractionLayer>

    {children}

</TempleInteractionLayer>


        </main>

    );

}



