import { Float, Sparkles } from "@react-three/drei";

export interface MysticTempleAtmosphereProps {
  intensity?: number;
}

export function MysticTempleAtmosphere({
  intensity = 1,
}: MysticTempleAtmosphereProps) {
  return (
    <>
      <ambientLight intensity={0.4 * intensity} />

      <pointLight
        position={[0, 3, 0]}

        intensity={2 * intensity}

        distance={10}

        color="#88aaff"
      />

      <Float
        speed={1}

        rotationIntensity={0.2}

        floatIntensity={0.4}
      >
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[1.8, 32, 32]} />

          <meshStandardMaterial
            transparent

            opacity={0.12}

            emissive="#4466ff"
          />
        </mesh>
      </Float>

      <Sparkles
        count={80}

        scale={8}

        size={2}

        speed={0.4}
      />
    </>
  );
}
