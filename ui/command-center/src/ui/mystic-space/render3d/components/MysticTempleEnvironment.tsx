
export function MysticTempleEnvironment(){

    return (

        <group
            data-mystic-temple-environment="true"
        >

            <mesh
                position={[0,-0.55,0]}
                scale={[30,0.2,30]}
            >

                <boxGeometry
                    args={[1,1,1]}
                />

                <meshStandardMaterial
                    color="#10152a"
                    metalness={0.35}
                    roughness={0.7}
                />

            </mesh>

        </group>

    );

}

