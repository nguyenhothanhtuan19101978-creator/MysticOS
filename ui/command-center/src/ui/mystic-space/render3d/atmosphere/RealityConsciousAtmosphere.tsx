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

    consciousness?: number;

}



export function RealityConsciousAtmosphere({

    consciousness = 0.8

}: Props){


    const atmosphereRef =

        useRef<THREE.Mesh | null>(null);



    const energyPulse =

        useEnergyPulse();



    useFrame(({clock})=>{


        if(!atmosphereRef.current){

            return;

        }



        const material =

            atmosphereRef.current.material as THREE.MeshStandardMaterial;



        const resonance =

            consciousness +

            energyPulse.current;



        material.emissiveIntensity =

            0.5 +

            resonance;



        material.opacity =

            0.05 +

            resonance * 0.05;



        atmosphereRef.current.rotation.y =

            clock.elapsedTime * 0.008;



    });



    return (


        <Sphere


            ref={atmosphereRef}


            position={[

                0,

                6,

                0

            ]}


            scale={[

                32,

                20,

                32

            ]}



            data-reality-conscious-atmosphere="active"


        >



            <meshStandardMaterial


                transparent


                depthWrite={false}


                color="#263a8a"


                emissive="#536dff"


                emissiveIntensity={1}


                roughness={1}


            />



        </Sphere>


    );


}