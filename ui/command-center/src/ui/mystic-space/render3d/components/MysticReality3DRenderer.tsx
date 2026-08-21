import {
    Canvas
} from "@react-three/fiber";


import {
    OrbitControls
} from "@react-three/drei";


import type {
    ReactNode
} from "react";



interface Props {

    children: ReactNode;

}



export function MysticReality3DRenderer({

    children

}: Props) {


    return (

        <div

            data-reality-3d-surface="true"

            style={{

                position: "absolute",

                inset: 0,

                width: "100%",

                height: "100%",

                zIndex: 0,

                pointerEvents: "auto",

                overflow: "hidden",

                transformStyle: "preserve-3d"

            }}

        >


            <Canvas


                camera={{


                    position: [

                        0,

                        1.15,

                        8

                    ],


                    fov: 50,


                    near: 0.1,


                    far: 1000


                }}



                gl={{


                    alpha: false


                }}



                style={{


                    width: "100%",


                    height: "100%",


                    display: "block"


                }}



            >


                {/*

                    MCK-REALITY-3D-VISUAL-006

                    Living Reality Background

                    Before:
                    Browser white background

                    After:
                    Deep Mystic Space

                */}


                <color

                    attach="background"

                    args={[

                        "#050510"

                    ]}

                />



                <ambientLight

                    intensity={0.45}

                />



                {children}



                <OrbitControls />



            </Canvas>


        </div>

    );

}