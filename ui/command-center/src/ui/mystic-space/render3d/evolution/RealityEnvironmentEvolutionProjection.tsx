import { RealityEnvironmentEvolutionRuntime } from "./RealityEnvironmentEvolutionRuntime";

export function RealityEnvironmentEvolutionProjection() {
  const runtime = new RealityEnvironmentEvolutionRuntime();

  const state = runtime.evolve();

  return (
    <group
      data-reality-evolution="true"

      data-phase={state.evolutionPhase}

      data-adaptation={state.adaptationLevel}
    >
      <mesh>
        <sphereGeometry args={[0.4, 32, 32]} />

        <meshStandardMaterial />
      </mesh>
    </group>
  );
}
