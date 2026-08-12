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


import type {
    MysticOSPortalTransition
}
from "./MysticOSPortalTransition";


import {
    createPortalTransition
}
from "./MysticOSPortalController";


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

}:Props){


    const realms =
        MysticOSRealmRegistry;



    const [
        interaction,
        setInteraction
    ] =
    useState<MysticOSRealmInteraction | null>(
        null
    );



    const [
        portalTransition,
        setPortalTransition
    ] =
    useState<MysticOSPortalTransition | null>(
        null
    );



    function handleRealmInteraction(

        value:MysticOSRealmInteraction

    ){

        setInteraction(
            value
        );

    }




    function handlePortalEnter(

        realmId:string

    ){

        const transition =

            createPortalTransition(
                realmId
            );


        setPortalTransition(
            transition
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



            data-portal-id={

                portalTransition?.portalId ?? ""

            }



            data-portal-active={

                portalTransition?.active ?? false

            }



            data-portal-progress={

                portalTransition?.progress ?? 0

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
                    rgba(24,32,74,0.95),
                    rgba(5,8,22,0.98) 48%,
                    rgba(2,3,10,1)
                )
                `,


                color:
                    "#FFFFFF"

            }}


        >



            <div


                data-layer=
                    "living-world-atmosphere"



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
                        circle at center,
                        rgba(255,215,0,0.12),
                        transparent 42%
                    )
                    `


                }}



            />





            <div


                data-layer=
                    "living-world-runtime"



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



                    onPortalEnter={

                        handlePortalEnter

                    }



                />




            </div>




        </section>

    );


}