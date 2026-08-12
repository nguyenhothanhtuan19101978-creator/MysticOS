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

                width: "100%",

                height:"auto",

                flex: 1,

                minHeight: 0,

                display: "flex",

                flexDirection: "column",

                overflow: "hidden",

                background:
                `
                radial-gradient(
                    circle at center,
                    #18204a 0%,
                    #050816 45%,
                    #02030a 100%
                )
                `,

                color: "#FFFFFF"

            }}

        >

            <TempleAtmosphere />


            <TempleDepthLayer />


            <TempleSymbolLayer />


            <TempleInteractionLayer>

                {children}

            </TempleInteractionLayer>


        </main>

    );

}
