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

                    /*
                        MCK-SPATIAL-RENDER-022.2

                        Reality framing correction.

                        Previous:
                            [0, 3, 8]

                        Problem:
                            Living Reality was projected too high,
                            placing the central presence behind the
                            Temple identity/header zone.

                        New:
                            [0, 1.15, 8]

                        Result:
                            Reality center moves downward into the
                            Temple sanctuary viewport while preserving
                            the surrounding world.
                    */

                    position: [

                        0,

                        1.15,

                        8

                    ],

                    fov: 50,

                    near: 0.1,

                    far: 1000

                }}

                style={{

                    width: "100%",

                    height: "100%",

                    display: "block"

                }}

            >

                <ambientLight />

                {children}

                <OrbitControls />

            </Canvas>

        </div>

    );

}