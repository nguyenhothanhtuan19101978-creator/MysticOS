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

    presence?: number;

}



export function FounderRealityBeacon({

    presence = 1

}: Props){


    const beaconRef =

        useRef<THREE.Mesh | null>(null);



    const lightRef =

        useRef<THREE.PointLight | null>(null);



    const pulse =

        useEnergyPulse();




    useFrame(()=>{


        if(!beaconRef.current){

            return;

        }



        const intensity =

            presence +

            pulse.current;



        beaconRef.current.scale.setScalar(

            1 +

            pulse.current * 0.25

        );



        const material =

            beaconRef.current.material as THREE.MeshStandardMaterial;



        material.emissiveIntensity =

            2 +

            intensity * 2;



        if(lightRef.current){

            lightRef.current.intensity =

                3 +

                intensity * 3;

        }


    });



    return (

        <group

            position={[

                0,

                4,

                0

            ]}

            data-founder-reality-beacon="active"

        >


            <pointLight

                ref={lightRef}

                color="#ffd86b"

                distance={25}

                intensity={4}

            />



            <Sphere

                ref={beaconRef}

                args={[

                    0.35,

                    32,

                    32

                ]}

            >


                <meshStandardMaterial

                    color="#fff1b0"

                    emissive="#ffcc55"

                    emissiveIntensity={3}

                    transparent

                    opacity={0.9}

                />


            </Sphere>



            <Sphere

                scale={[

                    3,

                    3,

                    3

                ]}

            >


                <meshStandardMaterial

                    color="#ffcc66"

                    emissive="#ff8844"

                    emissiveIntensity={1}

                    transparent

                    opacity={0.08}

                    depthWrite={false}

                />



            </Sphere>



        </group>

    );

}