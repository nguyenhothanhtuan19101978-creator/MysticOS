import type { CivilizationDecisionEvolutionContract } from "../contracts/CivilizationDecisionEvolutionContract";

interface Props {
  decision: CivilizationDecisionEvolutionContract;
}

export function CivilizationEvolutionDecisionProjection({ decision }: Props) {
  return (
    <group
      data-civilization-evolution-decision="true"

      data-score={decision.decisionScore}

      data-pressure={decision.evolutionPressure}

      data-adaptation={decision.adaptationLevel}

      data-directive={decision.nextDirective}
    >
      <mesh>
        <sphereGeometry args={[1 + decision.adaptationLevel, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
