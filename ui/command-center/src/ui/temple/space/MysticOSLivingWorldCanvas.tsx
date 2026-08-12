import {
    MysticOSSpatialZones
} from "./MysticOSSpatialZones";


import {
    MysticOSRealmRegistry
} from "./MysticOSRealmRegistry";


interface Props {

    children?:

        React.ReactNode;

}



export function MysticOSLivingWorldCanvas({

    children

}: Props) {


    return (

        <div

            data-living-world="true"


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
                    "isolate"

            }}

        >


            {/* =========================
                REALM IDENTITY LAYER
               ========================= */}


            <MysticOSSpatialZones

                realms={
                    MysticOSRealmRegistry
                }

            />



            {/* =========================
                CENTRAL MYSTICOS CORE AURA
               ========================= */}


            <div

                data-spatial-field="core-aura"


                style={{

                    position:
                        "absolute",


                    top:
                        "25%",


                    left:
                        "25%",


                    width:
                        "50%",


                    height:
                        "50%",


                    borderRadius:
                        "50%",


                    background:
                    `
                    radial-gradient(
                        circle,
                        rgba(255,215,0,0.20) 0%,
                        rgba(120,140,255,0.10) 35%,
                        transparent 70%
                    )
                    `,


                    pointerEvents:
                        "none",


                    zIndex:
                        1

                }}

            />



            {/* =========================
                SPATIAL ENERGY RINGS
               ========================= */}


            <div

                data-spatial-field="energy-ring"


                style={{

                    position:
                        "absolute",


                    top:
                        "50%",


                    left:
                        "50%",


                    width:
                        "320px",


                    height:
                        "320px",


                    transform:
                        "translate(-50%, -50%)",


                    borderRadius:
                        "50%",


                    border:
                    "1px solid rgba(255,215,0,0.25)",


                    pointerEvents:
                        "none",


                    zIndex:
                        2

                }}

            />



            {/* =========================
                MYSTICOS CORE CONTENT
               ========================= */}


            <div

                data-spatial-core-content="true"


                style={{

                    position:
                        "absolute",


                    top:
                        "50%",


                    left:
                        "50%",


                    transform:
                        "translate(-50%, -50%)",


                    width:
                        "40%",


                    height:
                        "40%",


                    display:
                        "flex",


                    justifyContent:
                        "center",


                    alignItems:
                        "center",


                    zIndex:
                        5

                }}

            >

                {
                    children
                }


            </div>



        </div>

    );

}