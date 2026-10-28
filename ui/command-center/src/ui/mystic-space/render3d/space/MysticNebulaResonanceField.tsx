import {
    Sphere
} from "@react-three/drei";


import {
    useFrame
} from "@react-three/fiber";


import {
    useRef
} from "react";


import type * as THREE from "three";


import {
    useEnergyPulse
} from "../energy/useEnergyPulse";



export function MysticNebulaResonanceField(){


    const nebulaRef =

        useRef<THREE.Mesh | null>(null);



    const energyPulse =

        useEnergyPulse();



    useFrame(()=>{


        if(!nebulaRef.current){

            return;

        }



        const scale =

            1.0 +

            energyPulse.current * 0.08;



        nebulaRef.current.scale.setScalar(

            scale

        );



        const material =

            nebulaRef.current.material as THREE.MeshStandardMaterial;



        material.opacity =

            0.08 +

            energyPulse.current * 0.08;



        material.emissiveIntensity =

            0.5 +

            energyPulse.current;



    });



    return (


        <Sphere


            ref={nebulaRef}


            position={[

                0,

                4,

                -6

            ]}


            scale={[

                18,

                12,

                10

            ]}



        >



            <meshStandardMaterial


                transparent


                opacity={0.12}


                color="#382060"


                emissive="#633cff"


                emissiveIntensity={0.8}


                roughness={1}


                depthWrite={false}


            />



        </Sphere>


    );


}