import type { RealityWorldMutationContract } from "../contracts/RealityWorldMutationContract";

interface Props {
  mutation: RealityWorldMutationContract;
}

export function CivilizationEvolutionProjection({ mutation }: Props) {
  return (
    <group
      data-world-mutation="true"

      data-evolution-phase={mutation.evolutionPhase}

      data-mutation-intensity={mutation.mutationIntensity}
    >
      <mesh>
        <sphereGeometry args={[1 + mutation.mutationIntensity, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
