import type {
    CSSProperties
} from "react";


interface MysticOSPresenceProps {

    className?: string;

}



export function MysticOSPresence(
{
    className

}: MysticOSPresenceProps
){

    const containerStyle: CSSProperties = {

        position:
            "relative",

        width:
            "100%",

        height:
            "100%",

        maxHeight:
            "420px",

        aspectRatio:
            "1 / 1",

        display:
            "flex",

        alignItems:
            "center",

        justifyContent:
            "center",

        flex:
            "1",

        minHeight:
            0,

        overflow:
            "hidden"

    };


    const presenceStyle: CSSProperties = {

        position:
            "relative",

        width:
            "min(70vw,320px)",

        height:
            "min(70vw,320px)",

        maxWidth:
            "320px",

        maxHeight:
            "320px",

        display:
            "flex",

        alignItems:
            "center",

        justifyContent:
            "center",

        borderRadius:
            "50%",


        overflow:
            "hidden",


        transform:
            "scale(1)",


        transition:
            "transform 800ms ease"


    };


    const coreStyle: CSSProperties = {

        width:
            "60%",

        height:
            "60%",


        borderRadius:
            "50%",


        display:
            "flex",


        alignItems:
            "center",


        justifyContent:
            "center",


        position:
            "relative",


        background:
            `
            radial-gradient(
                circle,
                rgba(255,215,0,0.35),
                rgba(255,215,0,0.05),
                transparent 70%
            )
            `,


        animation:
            "mysticos-presence-pulse 6s ease-in-out infinite"


    };


    return (

        <div

            className={className}

            data-presence="mysticos-presence"

            style={containerStyle}

        >

            <div

                data-presence-core="true"

                style={presenceStyle}

            >

                <div

                    style={coreStyle}

                />

            </div>


            <style>

                {`

                @keyframes mysticos-presence-pulse {

                    0% {

                        transform:
                            scale(1);

                        opacity:
                            0.8;

                    }


                    50% {

                        transform:
                            scale(1.08);

                        opacity:
                            1;

                    }


                    100% {

                        transform:
                            scale(1);

                        opacity:
                            0.8;

                    }

                }

                `}

            </style>


        </div>

    );

}