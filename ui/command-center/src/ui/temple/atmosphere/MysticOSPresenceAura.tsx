import type {
    ReactNode
}
from "react";


import type {
    CSSProperties
}
from "react";



interface MysticOSPresenceAuraProps {

    aura: {

        id:
            string;


        mode:
            string;


        intensity:
            number;


        color:
            string;


        enabled:
            boolean;

    };


    children:
        ReactNode;

}



export function MysticOSPresenceAura(
{
    aura,

    children

}: MysticOSPresenceAuraProps
){


    if(!aura.enabled){

        return null;

    }



    const containerStyle: CSSProperties = {


        position:
            "relative",


        width:
            "100%",


        height:
            "100%",


        maxHeight:
            "420px",


        flex:
            "1",


        minHeight:
            0,


        display:
            "flex",


        alignItems:
            "center",


        justifyContent:
            "center",


        overflow:
            "hidden"

    };



    const auraStyle: CSSProperties = {


        position:
            "absolute",


        inset:
            "0",


        display:
            "flex",


        alignItems:
            "center",


        justifyContent:
            "center",


        pointerEvents:
            "none",



        background:

            `
            radial-gradient(
                circle at center,
                rgba(
                    ${aura.color},
                    ${aura.intensity}
                ),
                transparent 70%
            )
            `,



        opacity:
            aura.intensity,



        transform:
            "scale(0.9)",



        transition:
            "all 1200ms ease"



    };



    const contentStyle: CSSProperties = {


        position:
            "relative",


        zIndex:
            1,


        width:
            "100%",


        height:
            "100%",


        display:
            "flex",


        alignItems:
            "center",


        justifyContent:
            "center",


        flex:
            "1",


        minHeight:
            0



    };



    return (

        <div

            data-presence-aura={aura.id}

            data-aura-mode={aura.mode}

            style={containerStyle}

        >


            <div

                style={auraStyle}

            />



            <div

                style={contentStyle}

            >

                {children}


            </div>



            <style>

                {`

                @keyframes mysticos-aura-flow {


                    0% {

                        transform:
                            scale(0.9);

                        opacity:
                            0.65;

                    }


                    50% {

                        transform:
                            scale(1);

                        opacity:
                            0.95;

                    }


                    100% {

                        transform:
                            scale(0.9);

                        opacity:
                            0.65;

                    }

                }


                `}

            </style>


        </div>

    );

}