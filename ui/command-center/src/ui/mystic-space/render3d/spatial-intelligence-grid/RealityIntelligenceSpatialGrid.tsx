import {
    useFrame
} from "@react-three/fiber";


import {
    useRef
} from "react";


import type * as THREE from "three";



interface Props {

    intelligence?: number;

}



export function RealityIntelligenceSpatialGrid({

    intelligence = 0.8

}: Props){



    const gridRef =

        useRef<THREE.Group | null>(null);




    useFrame(({clock})=>{


        if(!gridRef.current){

            return;

        }



        gridRef.current.rotation.y =

            clock.elapsedTime * 0.01;



        gridRef.current.position.y =

            Math.sin(

                clock.elapsedTime * 0.3

            ) * 0.03;



    });



    const lines = Array.from({

        length:24

    });



    return (

        <group

            ref={gridRef}

            position={[

                0,

                -0.38,

                0

            ]}


            data-reality-intelligence-grid="active"

            data-intelligence-level={intelligence}

        >



            {

                lines.map((_,index)=>(


                    <mesh

                        key={index}

                        rotation={[

                            -Math.PI / 2,

                            0,

                            index *

                            Math.PI /

                            24

                        ]}

                    >


                        <planeGeometry

                            args={[

                                22,

                                0.008

                            ]}

                        />


                        <meshStandardMaterial

                            color="#00d9ff"

                            emissive="#00d9ff"

                            emissiveIntensity={

                                intelligence *

                                1.5

                            }


                            transparent

                            opacity={0.18}

                        />


                    </mesh>


                ))

            }



        </group>

    );

}