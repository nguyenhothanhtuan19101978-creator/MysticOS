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

    weatherState?: number;

}



export function RealityWeatherIntelligenceLayer({

    weatherState = 0.7

}: Props){


    const cloudRef =

        useRef<THREE.Group | null>(null);



    const energyPulse =

        useEnergyPulse();



    useFrame(({clock})=>{


        if(!cloudRef.current){

            return;

        }



        const resonance =

            weatherState +

            energyPulse.current;



        cloudRef.current.rotation.y =

            clock.elapsedTime * 0.01;



        cloudRef.current.position.y =

            Math.sin(

                clock.elapsedTime * 0.3

            ) *

            0.15;



        cloudRef.current.scale.setScalar(

            1 +

            resonance * 0.03

        );


    });



    return (


        <group


            ref={cloudRef}


            position={[

                0,

                8,

                0

            ]}


            data-reality-weather-intelligence="active"


        >



            <mesh>


                <sphereGeometry


                    args={[

                        20,

                        32,

                        32

                    ]}


                />


                <meshStandardMaterial


                    transparent


                    depthWrite={false}


                    opacity={0.035}


                    color="#6b78ff"


                    emissive="#4d5cff"


                    emissiveIntensity={0.8}


                />


            </mesh>



        </group>


    );

}