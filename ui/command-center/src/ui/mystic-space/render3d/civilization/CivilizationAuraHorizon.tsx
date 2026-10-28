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

    civilizationLevel?: number;

}



export function CivilizationAuraHorizon({

    civilizationLevel = 0.6

}: Props){


    const horizonRef =

        useRef<THREE.Mesh | null>(null);



    const energyPulse =

        useEnergyPulse();




    useFrame(({clock})=>{


        if(!horizonRef.current){

            return;

        }



        const material =

            horizonRef.current.material as THREE.MeshStandardMaterial;



        material.emissiveIntensity =

            1 +

            civilizationLevel +

            energyPulse.current;



        horizonRef.current.rotation.z =

            clock.elapsedTime * 0.02;



    });



    return (


        <mesh


            ref={horizonRef}


            rotation={[

                -Math.PI / 2,

                0,

                0

            ]}


            position={[

                0,

                0.15,

                0

            ]}



        >



            <ringGeometry


                args={[

                    18,

                    18.15,

                    256

                ]}



            />



            <meshStandardMaterial


                transparent


                opacity={0.35}


                color="#5b4cff"


                emissive="#7755ff"


                emissiveIntensity={1.2}


                depthWrite={false}


            />



        </mesh>


    );

}