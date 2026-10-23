import {
    Points,
    Point,
    PointMaterial
} from "@react-three/drei";


import {
    useFrame
} from "@react-three/fiber";


import {
    useRef
} from "react";


import type * as THREE from "three";



export function MysticCosmosStarField(){


    const starFieldRef =

        useRef<THREE.Group | null>(null);



    const stars = Array.from({

        length:350

    });



    useFrame(({clock})=>{


        if(!starFieldRef.current){

            return;

        }



        starFieldRef.current.rotation.y =

            clock.elapsedTime * 0.015;



    });



    return (


        <group

            ref={starFieldRef}

            position={[

                0,

                5,

                -10

            ]}

            data-mystic-cosmos="living"

        >



            <Points>



                {

                    stars.map((_,index)=>(


                        <Point


                            key={index}


                            position={[
                                ((index * 17) % 600) / 10 - 30,
                                ((index * 29) % 400) / 10 - 20,
                                ((index * 37) % 400) / 10 - 20
                            ]}


                        />


                    ))

                }



                <PointMaterial


                    transparent


                    color="#8fa8ff"


                    size={0.045}


                    sizeAttenuation


                    opacity={0.8}


                />


            </Points>



        </group>


    );


}