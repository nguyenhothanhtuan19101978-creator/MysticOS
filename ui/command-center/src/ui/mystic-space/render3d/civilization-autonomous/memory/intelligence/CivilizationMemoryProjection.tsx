import type { AutonomousCivilizationMemoryContract } from "../contracts/AutonomousCivilizationMemoryContract";

interface Props {
  memory: AutonomousCivilizationMemoryContract;
}

export function CivilizationMemoryProjection({ memory }: Props) {
  return (
    <group
      data-civilization-memory="true"

      data-history={memory.historicalMemory}

      data-experience={memory.experienceMemory}

      data-continuity={memory.knowledgeContinuity}

      data-stability={memory.memoryStability}
    >
      <mesh>
        <sphereGeometry args={[1 + memory.memoryStability, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
