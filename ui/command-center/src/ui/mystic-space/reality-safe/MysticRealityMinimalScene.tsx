export function MysticRealityMinimalScene() {
    return (
        <>
            <ambientLight intensity={0.6} />

            <directionalLight
                position={[3, 3, 3]}
            />

            <mesh>
                <sphereGeometry
                    args={[1, 32, 32]}
                />

                <meshStandardMaterial
                    color="#7dd3fc"
                />
            </mesh>
        </>
    );
}
