import { RealityEnvironmentGovernanceRuntime } from "./RealityEnvironmentGovernanceRuntime";

export function RealityEnvironmentGovernanceProjection() {
  const runtime = new RealityEnvironmentGovernanceRuntime();

  const state = runtime.evaluate();

  return (
    <group
      data-environment-governance="true"

      data-decision={state.decision}

      data-risk={state.riskLevel}

      data-approved={state.allowed}
    >
      <mesh>
        <sphereGeometry args={[0.15, 16, 16]} />

        <meshStandardMaterial />
      </mesh>
    </group>
  );
}
