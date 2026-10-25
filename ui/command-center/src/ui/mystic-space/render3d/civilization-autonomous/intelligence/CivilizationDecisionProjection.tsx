import type { AutonomousCivilizationWorldContract } from "../contracts/AutonomousCivilizationWorldContract";

interface Props {
  civilization: AutonomousCivilizationWorldContract;
}

export function CivilizationDecisionProjection({ civilization }: Props) {
  return (
    <group
      data-autonomous-civilization="true"

      data-civilization-id={civilization.civilizationId}

      data-growth-state={civilization.growthState}

      data-directive={civilization.worldDirective}
    >
      <mesh>
        <sphereGeometry args={[1 + civilization.intelligenceLevel, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
