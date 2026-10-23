import {
    Points,
    PointMaterial,
    Point
} from "@react-three/drei";


import {
    useFrame
} from "@react-three/fiber";


import {
    useMemo,
    useRef
} from "react";


import type * as THREE from "three";



export function MysticRealityEnergyField(){


    const pointsRef =

        useRef<THREE.Group | null>(null);



    const particles = useMemo(
        () =>
            Array.from({ length: 120 }, (_, index) => {
                const x = Math.sin((index + 1) * 12.9898) * 43758.5453;
                const y = Math.sin((index + 1) * 78.233) * 12345.6789;
                const z = Math.sin((index + 1) * 39.3467) * 24634.6345;

                return [
                    (x - Math.floor(x)) * 10 - 5,
                    (y - Math.floor(y)) * 5,
                    (z - Math.floor(z)) * 10 - 5,
                ] as [number, number, number];
            }),
        []
    );



    useFrame(({clock})=>{


        if(!pointsRef.current){

            return;

        }



        pointsRef.current.rotation.y =

            clock.elapsedTime * 0.05;



        pointsRef.current.position.y =

            Math.sin(
                clock.elapsedTime * 0.4
            ) * 0.08;


    });



    return (


        <group

            ref={pointsRef}

            position={[

                0,

                2,

                0

            ]}

            data-reality-energy-dust="living"

        >



            <Points>



                {
                    particles.map((position, index) => (
                        <Point
                            key={index}
                            position={position}
                        />
                    ))

                }



                <PointMaterial


                    transparent


                    color="#00d9ff"


                    size={0.06}


                    sizeAttenuation


                    opacity={0.75}


                />



            </Points>



        </group>


    );


}