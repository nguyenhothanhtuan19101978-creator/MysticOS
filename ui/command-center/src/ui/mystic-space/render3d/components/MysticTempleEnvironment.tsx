import {
    Box,
    Cylinder,
    Sphere
} from "@react-three/drei";


export function MysticTempleEnvironment(){

    const pillars = Array.from({
        length:16
    });


    const ringPoints = Array.from({
        length:32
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


            {/* Central Reality Core */}

            <Sphere

                position={[0,1,0]}

                scale={[1.15,1.15,1.15]}

            >

                <meshStandardMaterial

                    color="#171d3a"

                    emissive="#31256b"

                    emissiveIntensity={0.8}

                    metalness={0.45}

                    roughness={0.35}

                />

            </Sphere>


            {/* Inner spatial ring */}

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
                    emissiveIntensity={1}
                    transparent
                    opacity={0.75}
                />

            </mesh>


            {/* Outer spatial ring */}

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
                    emissiveIntensity={0.8}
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

                            emissiveIntensity={0.7}

                            metalness={0.5}

                            roughness={0.4}

                        />

                    </Cylinder>

                );

            })}


            {/* Spatial perimeter lights */}

            {ringPoints.map((_,index)=>{

                const angle =
                    index * Math.PI * 2 / ringPoints.length;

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

                            emissiveIntensity={1.5}

                        />

                    </Sphere>

                );

            })}


            {/* Central energy beacon */}

            <Sphere

                position={[0,3.2,0]}

                args={[0.18,24,24]}

            >

                <meshStandardMaterial

                    color="#6755ff"

                    emissive="#7755ff"

                    emissiveIntensity={2}

                />

            </Sphere>


        </>

    );

}
