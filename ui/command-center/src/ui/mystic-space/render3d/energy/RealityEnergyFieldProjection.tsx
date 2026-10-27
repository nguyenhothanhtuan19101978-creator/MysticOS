import {
    useRef
} from "react";


import {
    useFrame
} from "@react-three/fiber";


import {
    Sphere
} from "@react-three/drei";


import type * as THREE from "three";


import type {

    RealityEnergyFieldBinding

}

from "../contracts/RealityEnergyFieldBinding";


import {

    useEnergyPulse

}

from "./useEnergyPulse";



interface Props {

    field:
    RealityEnergyFieldBinding;

}



export function RealityEnergyFieldProjection({

    field

}:Props){


    const sphereRef =

        useRef<THREE.Mesh | null>(null);



    const energyPulse =

        useEnergyPulse();



    useFrame(()=>{


        if(!sphereRef.current){

            return;

        }


        const pulse =

            1 +
            energyPulse.current * 0.15;



        sphereRef.current.scale.setScalar(

            pulse

        );


    });



    return (

        <Sphere

            ref={sphereRef}

            scale={

                [

                    field.radius / 5,
                    field.radius / 5,
                    field.radius / 5

                ]

            }


            position={[0,1,0]}


        >


            <meshStandardMaterial

                transparent

                opacity={

                    field.intensity * 0.35
                    +
                    energyPulse.current * 0.2

                }


                emissive="#00d9ff"

                emissiveIntensity={

                    0.4 +
                    energyPulse.current

                }


            />


        </Sphere>

    );

}