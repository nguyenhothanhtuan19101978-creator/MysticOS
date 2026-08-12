import type {
    ReactNode
}
from "react";

import {
    useState
}
from "react";

import type {
    MysticOSRealmInteraction
}
from "./MysticOSRealmInteraction";

import {
    MysticOSRealmRegistry
}
from "./MysticOSRealmRegistry";

import {
    MysticOSSpatialZones
}
from "./MysticOSSpatialZones";



interface Props {

    children?:
        ReactNode;

}



export function MysticOSLivingWorldCanvas({

    children

}: Props) {


    const realms =
        MysticOSRealmRegistry;


    const [interaction,setInteraction] =
        useState<MysticOSRealmInteraction | null>(
            null
        );



    function handleRealmInteraction(
        value:MysticOSRealmInteraction
    ){

        setInteraction(
            value
        );

    }



    return (

        <section

            data-living-world-canvas="true"

            data-active-realm={
                interaction?.realmId ?? ""
            }

            data-active-zone={
                interaction?.zoneId ?? ""
            }

            data-interaction-type={
                interaction?.type ?? ""
            }

            data-interaction-active={
                interaction?.active ?? false
            }


            style={{

                position:
                    "relative",


                width:
                    "100%",


                height:
                    "100%",


                minHeight:
                    0,


                flex:
                    1,


                display:
                    "flex",


                flexDirection:
                    "column",


                overflow:
                    "hidden",


                borderRadius:
                    "32px",


                background:

                `
                radial-gradient(
                    circle at center,
                    rgba(24,32,74,0.92),
                    rgba(5,8,22,0.96) 48%,
                    rgba(2,3,10,1)
                )
                `,


                color:
                    "#FFFFFF"

            }}

        >


            <div

                data-layer="living-world-atmosphere"

                style={{

                    position:
                        "absolute",

                    inset:
                        0,

                    zIndex:
                        0,

                    pointerEvents:
                        "none",

                    background:

                    `
                    radial-gradient(
                        circle at 50% 45%,
                        rgba(255,215,0,0.08),
                        transparent 38%
                    )
                    `

                }}

            />



            <div

                data-layer="living-world-content"

                style={{

                    position:
                        "relative",

                    zIndex:
                        1,

                    width:
                        "100%",


                    height:
                        "100%",


                    minHeight:
                        0,


                    flex:
                        1,


                    display:
                        "flex",


                    flexDirection:
                        "column",


                    overflow:
                        "hidden"

                }}

            >


                {children}



                <MysticOSSpatialZones

                    realms={
                        realms
                    }


                    interaction={
                        interaction
                    }


                    onInteraction={
                        handleRealmInteraction
                    }

                />


            </div>


        </section>

    );

}