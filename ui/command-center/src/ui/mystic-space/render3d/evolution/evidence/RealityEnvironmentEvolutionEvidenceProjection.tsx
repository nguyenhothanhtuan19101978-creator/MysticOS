import { RealityEnvironmentEvolutionEvidenceRuntime } from "./RealityEnvironmentEvolutionEvidenceRuntime";

export function RealityEnvironmentEvolutionEvidenceProjection() {
  const runtime = new RealityEnvironmentEvolutionEvidenceRuntime();

  const evidence = runtime.collect();

  return (
    <group
      data-environment-evidence="true"

      data-phase={evidence.evolutionPhase}

      data-mutations={evidence.mutationCount}

      data-adaptation={evidence.adaptationScore}

      data-governance={evidence.governanceApproved}

      data-status={evidence.evidenceStatus}
    >
      <mesh>
        <sphereGeometry args={[0.2, 24, 24]} />

        <meshStandardMaterial />
      </mesh>
    </group>
  );
}
