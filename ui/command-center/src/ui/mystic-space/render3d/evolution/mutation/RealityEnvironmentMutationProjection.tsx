import { RealityEnvironmentMutationRuntime } from "./RealityEnvironmentMutationRuntime";

export function RealityEnvironmentMutationProjection() {
  const runtime = new RealityEnvironmentMutationRuntime();

  const mutation = runtime.mutate();

  return (
    <group
      data-environment-mutation="true"

      data-mutation-id={mutation.mutationId}

      data-intensity={mutation.intensity}
    >
      <mesh
        scale={[
          1 + mutation.intensity,
          1 + mutation.intensity,
          1 + mutation.intensity,
        ]}
      >
        <sphereGeometry args={[0.25, 32, 32]} />

        <meshStandardMaterial />
      </mesh>
    </group>
  );
}
