import type { RealityWorldMemoryContinuumContract } from "../contracts/RealityWorldMemoryContinuumContract";

interface Props {
  memory: RealityWorldMemoryContinuumContract;
}

export function RealityMemoryFieldProjection({ memory }: Props) {
  return (
    <group
      data-reality-memory-field="true"

      data-history={memory.historicalDepth}

      data-experience={memory.experienceAccumulation}

      data-spatial-memory={memory.spatialMemory}

      data-resonance={memory.memoryResonance}
    >
      <mesh>
        <sphereGeometry args={[1 + memory.memoryResonance, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
