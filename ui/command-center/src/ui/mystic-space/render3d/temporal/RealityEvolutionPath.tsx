interface Props {
  points: number;
}

export function RealityEvolutionPath({ points }: Props) {
  return (
    <group name="temporal-evolution-path">
      {Array.from({
        length: points,
      }).map((_, index) => (
        <mesh
          key={index}

          position={[index * 1.5, 0, 0]}
        >
          <sphereGeometry args={[0.05]} />

          <meshStandardMaterial
            emissive="#55ccff"

            emissiveIntensity={1}
          />
        </mesh>
      ))}
    </group>
  );
}
