import {
    Box,
    Cylinder,
    Sphere
} from "@react-three/drei";


import {
    useRef
} from "react";


import {
    useFrame
} from "@react-three/fiber";


import type * as THREE from "three";


import {
    useEnergyPulse
} from "../energy/useEnergyPulse";



export function MysticTempleEnvironment(){


    const pillars = Array.from({
        length:16
    });


    const ringPoints = Array.from({
        length:32
    });



    const beaconRef =

        useRef<THREE.Mesh | null>(null);



    const beaconLightRef =

        useRef<THREE.PointLight | null>(null);



    const coreRef =

        useRef<THREE.Mesh | null>(null);



    const energyPulse =

        useEnergyPulse();





    useFrame(()=>{


        const pulse =

            1 +

            energyPulse.current * 0.25;




        if(beaconRef.current){


            beaconRef.current.scale.setScalar(

                pulse

            );


        }





        if(coreRef.current){


            coreRef.current.scale.setScalar(

                1 +

                energyPulse.current * 0.05

            );


        }





        if(beaconLightRef.current){


            beaconLightRef.current.intensity =

                1.5 +

                energyPulse.current * 2;


        }


    });





    return (

        <>

            <ambientLight

                intensity={0.35}

            />



            <directionalLight

                position={[6,10,6]}

                intensity={1.2}

            />



            <pointLight

                position={[0,4,0]}

                intensity={2}

                distance={18}

            />





            {/* Reality Foundation */}



            <Box

                position={[0,-0.55,0]}

                scale={[30,0.2,30]}

            >


                <meshStandardMaterial

                    color="#10152a"

                    metalness={0.35}

                    roughness={0.7}

                />


            </Box>







            {/* Living Reality Core */}



            <Sphere


                ref={coreRef}


                position={[0,1,0]}


                scale={[

                    1.15,

                    1.15,

                    1.15

                ]}


            >


                <meshStandardMaterial



                    color="#171d3a"



                    emissive="#31256b"



                    emissiveIntensity={


                        0.8 +

                        energyPulse.current * 1.2


                    }



                    metalness={0.45}



                    roughness={0.35}



                />


            </Sphere>
                        {/* Inner spatial resonance ring */}


            <mesh

                rotation={[-Math.PI / 2,0,0]}

                position={[0,-0.42,0]}

            >

                <ringGeometry

                    args={[3.2,3.28,64]}

                />


                <meshStandardMaterial

                    color="#27315d"

                    emissive="#27315d"

                    emissiveIntensity={

                        1 +

                        energyPulse.current * 1.5

                    }

                    transparent

                    opacity={0.75}

                />


            </mesh>






            {/* Outer spatial resonance ring */}


            <mesh

                rotation={[-Math.PI / 2,0,0]}

                position={[0,-0.41,0]}

            >

                <ringGeometry

                    args={[7.5,7.62,96]}

                />


                <meshStandardMaterial

                    color="#3b4675"

                    emissive="#303d76"

                    emissiveIntensity={

                        0.8 +

                        energyPulse.current

                    }

                    transparent

                    opacity={0.55}

                />


            </mesh>







            {/* Reality perimeter pillars */}



            {pillars.map((_,index)=>{


                const angle =

                    index * Math.PI / 8;



                const radius = 9;



                return (


                    <Cylinder


                        key={index}


                        position={[


                            Math.cos(angle) * radius,


                            1.5,


                            Math.sin(angle) * radius


                        ]}



                        args={[

                            0.18,

                            0.32,

                            3

                        ]}


                    >


                        <meshStandardMaterial


                            color="#252d52"


                            emissive="#20285c"


                            emissiveIntensity={


                                0.7 +

                                energyPulse.current * 0.5


                            }


                            metalness={0.5}


                            roughness={0.4}


                        />


                    </Cylinder>


                );


            })}







            {/* Spatial perimeter lights */}



            {ringPoints.map((_,index)=>{


                const angle =

                    index *

                    Math.PI *

                    2 /

                    ringPoints.length;



                const radius = 11;



                return (


                    <Sphere


                        key={index}


                        position={[


                            Math.cos(angle) * radius,


                            0.05,


                            Math.sin(angle) * radius


                        ]}



                        args={[0.06,12,12]}


                    >


                        <meshStandardMaterial


                            color="#3d5afe"


                            emissive="#3d5afe"


                            emissiveIntensity={


                                1.5 +

                                energyPulse.current


                            }


                        />


                    </Sphere>


                );


            })}







            {/* Living Central Energy Beacon */}



            <pointLight


                ref={beaconLightRef}


                position={[0,3.2,0]}


                color="#7755ff"


                intensity={2}


                distance={12}


            />





            <Sphere


                ref={beaconRef}


                position={[0,3.2,0]}


                args={[0.18,24,24]}


            >


                <meshStandardMaterial


                    color="#6755ff"


                    emissive="#7755ff"


                    emissiveIntensity={


                        2 +

                        energyPulse.current * 2


                    }


                />


            </Sphere>




        </>

    );

}