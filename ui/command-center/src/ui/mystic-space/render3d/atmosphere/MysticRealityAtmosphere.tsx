export function MysticRealityAtmosphere() {
  return (
    <>
      <ambientLight intensity={0.35} color="#6c7cff" />

      <directionalLight position={[5, 8, 5]} intensity={1.4} color="#ffffff" />

      <pointLight
        position={[0, 3, 0]}
        intensity={2.5}
        distance={12}
        color="#7c5cff"
      />

      <pointLight
        position={[-5, 2, -3]}
        intensity={1.8}
        distance={10}
        color="#00d9ff"
      />

      <pointLight
        position={[5, 1, -4]}
        intensity={1.5}
        distance={8}
        color="#ffd36b"
      />

      <fog attach="fog" args={["#080b1a", 4, 35]} />
    </>
  );
}
