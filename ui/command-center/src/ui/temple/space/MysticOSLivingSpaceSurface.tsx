import type {
    ReactNode
} from "react";

import type {
    MysticOSLivingSpaceSurfaceContract
} from "../contracts/MysticOSLivingSpaceSurfaceContract";
import {
    MysticOSLivingWorldCanvas
} from "./MysticOSLivingWorldCanvas";

interface Props {

    space:

        MysticOSLivingSpaceSurfaceContract;


    children:

        ReactNode;

}



export function MysticOSLivingSpaceSurface({

    space,

    children

}: Props) {


    return (

        <section

            data-space-id={
                space.id
            }


            data-spatial-world="living"


            style={{

                position:
                    "relative",


                width:
                    "100%",


                height:
                    "100%",


                flex:
                    1,


                minHeight:
                    0,


                overflow:
                    "hidden",


                isolation:
                    "isolate",


                display:
                    "flex",


                flexDirection:
                    "column",


                background:
                `
                radial-gradient(
                    circle at center,
                    rgba(255,215,0,0.12) 0%,
                    rgba(24,32,74,0.35) 35%,
                    rgba(2,3,10,0.95) 100%
                )
                `,


            }}


        >


            {/* Spatial atmosphere layer */}

            <div

                data-spatial-layer="ambient"

                style={{

                    position:
                        "absolute",


                    inset:
                        0,


                    pointerEvents:
                        "none",


                    zIndex:
                        0,


                    background:
                    `
                    radial-gradient(
                        ellipse at center,
                        rgba(255,255,255,0.06),
                        transparent 60%
                    )
                    `

                }}

            />



            {/* Living world content */}

           <div

    data-spatial-layer="world"

    style={{

        position:
            "relative",

        width:
            "100%",

        height:
            "100%",

        flex:
            1,

        minHeight:
            0,

        zIndex:
            1,

        overflow:
            "hidden"

    }}

>

    <MysticOSLivingWorldCanvas>

        {children}

    </MysticOSLivingWorldCanvas>


</div>



        </section>

    );

}