import type { RealityAutonomousAdaptationContract } from "../contracts/RealityAutonomousAdaptationContract";

interface Props {
  adaptation: RealityAutonomousAdaptationContract;
}

export function AutonomousEnvironmentAdaptationProjection({
  adaptation,
}: Props) {
  return (
    <group
      data-autonomous-environment="true"

      data-adaptation-state={adaptation.environmentResponse}

      data-adaptation-strength={adaptation.adaptationStrength}
    >
      <mesh>
        <sphereGeometry args={[1 + adaptation.adaptationStrength, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
