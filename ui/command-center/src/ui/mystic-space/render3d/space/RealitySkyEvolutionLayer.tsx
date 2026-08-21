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



interface Props {

    evolution?: number;

}



export function RealitySkyEvolutionLayer({

    evolution = 0.5

}: Props){


    const skyRef =

        useRef<THREE.Mesh | null>(null);



    const energyPulse =

        useEnergyPulse();



    useFrame(({clock})=>{


        if(!skyRef.current){

            return;

        }



        const material =

            skyRef.current.material as THREE.MeshStandardMaterial;



        material.emissiveIntensity =


            0.4 +

            evolution +

            energyPulse.current;



        material.opacity =


            0.08 +

            evolution * 0.08;



        skyRef.current.rotation.y =

            clock.elapsedTime * 0.01;



    });



    return (


        <Sphere


            ref={skyRef}


            position={[

                0,

                10,

                0

            ]}



            scale={[

                45,

                35,

                45

            ]}



        >


            <meshStandardMaterial


                side={2}


                transparent


                depthWrite={false}


                color="#18204d"


                emissive="#465cff"


                emissiveIntensity={0.8}


                roughness={1}


            />


        </Sphere>


    );


}