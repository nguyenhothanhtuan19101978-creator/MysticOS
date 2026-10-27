import {
    useFrame
} from "@react-three/fiber";


import {
    useRef
} from "react";


import type * as THREE from "three";



export function RealityWorldConsciousGeometry(){


    const geometryRef =

        useRef<THREE.Mesh | null>(null);



    useFrame(({clock})=>{


        if(!geometryRef.current){

            return;

        }



        geometryRef.current.rotation.y =

            clock.elapsedTime * 0.02;



        geometryRef.current.position.y =

            Math.sin(
                clock.elapsedTime * 0.5
            ) * 0.05;



    });



    return (

        <mesh

            ref={geometryRef}

            position={[

                0,

                0.02,

                0

            ]}

        >


            <torusGeometry

                args={[

                    11,

                    0.025,

                    16,

                    256

                ]}

            />


            <meshStandardMaterial

                color="#00d9ff"

                emissive="#00d9ff"

                emissiveIntensity={1.8}

                transparent

                opacity={0.55}

            />


        </mesh>

    );

}