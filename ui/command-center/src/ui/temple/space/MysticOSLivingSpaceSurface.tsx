import type {
    ReactNode
} from "react";

import type {
    MysticOSLivingSpaceSurfaceContract
} from "../contracts/MysticOSLivingSpaceSurfaceContract";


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

        <div

            data-space-id={space.id}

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


                display:
                    "flex",


                justifyContent:
                    "center",


                alignItems:
                    "center",


                overflow:
                    "hidden",


                borderRadius:
                    "48px",


                background:
                `
                radial-gradient(
                    ellipse at center,
                    rgba(255,215,0,0.18),
                    rgba(0,0,0,0.85)
                )
                `

            }}

        >

            {children}

        </div>

    );

}