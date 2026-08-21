import {
    Points,
    PointMaterial,
    Point
} from "@react-three/drei";


import {
    useFrame
} from "@react-three/fiber";


import {
    useRef
} from "react";


import type * as THREE from "three";



export function MysticRealityEnergyField(){


    const pointsRef =

        useRef<THREE.Group | null>(null);



    const particles = Array.from({

        length:120

    });



    useFrame(({clock})=>{


        if(!pointsRef.current){

            return;

        }



        pointsRef.current.rotation.y =

            clock.elapsedTime * 0.05;



        pointsRef.current.position.y =

            Math.sin(
                clock.elapsedTime * 0.4
            ) * 0.08;


    });



    return (


        <group

            ref={pointsRef}

            position={[

                0,

                2,

                0

            ]}

            data-reality-energy-dust="living"

        >



            <Points>



                {
                    particles.map((_,index)=>(


                        <Point

                            key={index}


                            position={[

                                Math.random()*10-5,

                                Math.random()*5,

                                Math.random()*10-5

                            ]}


                        />


                    ))

                }



                <PointMaterial


                    transparent


                    color="#00d9ff"


                    size={0.06}


                    sizeAttenuation


                    opacity={0.75}


                />



            </Points>



        </group>


    );


}