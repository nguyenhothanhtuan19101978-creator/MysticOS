// src/ui/mystic-space/entities/FounderRealityPresence3D.tsx


export function FounderRealityPresence3D(){


    return (

        <group

            data-founder-spatial-presence="true"

        >


            {/* Founder Core Marker */}

            <mesh

                position={[
                    0,
                    1,
                    0
                ]}

            >

                <sphereGeometry

                    args={[
                        0.35,
                        32,
                        32
                    ]}

                />


                <meshStandardMaterial

                    color="gold"

                    emissive="gold"

                    emissiveIntensity={
                        0.4
                    }

                />


            </mesh>



            {/* Founder Ground Anchor */}

            <mesh

                position={[
                    0,
                    0.02,
                    0
                ]}

            >

                <cylinderGeometry

                    args={[
                        0.8,
                        0.8,
                        0.05,
                        64
                    ]}

                />


                <meshStandardMaterial

                    color="orange"

                />


            </mesh>


        </group>

    );

}