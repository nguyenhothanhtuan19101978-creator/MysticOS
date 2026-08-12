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

            data-temple-shell="true"

            style={{

                width:"100%",

                height:"100%",

                flex:1,

                minHeight:0,

                position:"relative",

                display:"flex",

                flexDirection:"column",

                overflow:"hidden",

                background:
                `
                radial-gradient(
                    circle at center,
                    #18204a 0%,
                    #050816 45%,
                    #02030a 100%
                )
                `,

                color:"#FFFFFF"

            }}

        >

            <div

                style={{

                    position:"absolute",

                    inset:0,

                    zIndex:0,

                    pointerEvents:"none"

                }}

            >

                <TempleAtmosphere />

            </div>



            <div

                style={{

                    position:"absolute",

                    inset:0,

                    zIndex:1,

                    pointerEvents:"none"

                }}

            >

                <TempleDepthLayer />

            </div>



            <div

                style={{

                    position:"absolute",

                    inset:0,

                    zIndex:2,

                    pointerEvents:"none"

                }}

            >

                <TempleSymbolLayer />

            </div>



            <div

                style={{

                    position:"relative",

                    zIndex:3,

                    width:"100%",

                    height:"100%",

                    flex:1,

                    minHeight:0,

                    display:"flex",

                    flexDirection:"column"

                }}

            >

                <TempleInteractionLayer>

                    {children}

                </TempleInteractionLayer>

            </div>

perspective:
"1600px",

transformStyle:
"preserve-3d",

        </main>

    );

}