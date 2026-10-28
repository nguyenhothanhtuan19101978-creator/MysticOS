import { useRef } from "react";

import {
    useFrame
} from "@react-three/fiber";

import type * as THREE from "three";


import {
    RealityAtmosphereResonanceRuntime
} from "../runtime/RealityAtmosphereResonanceRuntime";


import {
    useEnergyPulse
} from "../../energy/useEnergyPulse";



interface Props {

    energy?: number;

    lighting?: number;

}



export function RealityAtmosphereResonanceProjection({

    energy = 0.8,

    lighting = 0.9

}: Props){


    const groupRef =
        useRef<THREE.Group | null>(null);



    const energyPulse =
        useEnergyPulse();



    const atmosphere =

        new RealityAtmosphereResonanceRuntime()
            .generate(
                energy,
                lighting
            );



    useFrame(()=>{


        if(!groupRef.current){
            return;
        }


        const pulse =

            1 +
            energyPulse.current * 0.12;



        groupRef.current.scale.setScalar(
            pulse
        );


    });



    return (

        <group

            ref={groupRef}

            data-atmosphere-resonance={
                atmosphere.resonance
            }

        >


            <ambientLight

                intensity={

                    atmosphere.ambientGlow
                    +
                    energyPulse.current * 0.6

                }

                color="#9f8cff"

            />



            <pointLight

                intensity={

                    atmosphere.ambientGlow * 2
                    +
                    energyPulse.current * 2

                }

                distance={18}

                color="#4deaff"

            />



            <fog

                attach="fog"

                color="#15102b"

                near={5}

                far={45}

            />


        </group>

    );

}