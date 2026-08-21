import {
    useFrame
} from "@react-three/fiber";


import {
    useRef
} from "react";


import type * as THREE from "three";



export function RealityCivilizationMemoryHorizon(){


    const horizonRef =

        useRef<THREE.Mesh | null>(null);



    useFrame(({clock})=>{


        if(!horizonRef.current){

            return;

        }


        horizonRef.current.rotation.y =

            clock.elapsedTime * 0.03;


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

                    14,

                    14.08,

                    128

                ]}

            />


            <meshStandardMaterial

                color="#4433aa"

                emissive="#6655ff"

                emissiveIntensity={1.5}

                transparent

                opacity={0.45}

            />


        </mesh>

    );

}