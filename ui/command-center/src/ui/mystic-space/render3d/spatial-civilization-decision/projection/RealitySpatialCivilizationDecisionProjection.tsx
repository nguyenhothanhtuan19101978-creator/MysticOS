import { RealitySpatialCivilizationDecisionRuntime } from "../runtime/RealitySpatialCivilizationDecisionRuntime";

interface Props {
  governance?: number;

  intelligence?: number;

  context?: number;
}

export function RealitySpatialCivilizationDecisionProjection({
  governance = 0.9,

  intelligence = 0.9,

  context = 0.9,
}: Props) {
  const decision = new RealitySpatialCivilizationDecisionRuntime().decide(
    governance,

    intelligence,

    context,
  );

  return (
    <group
      data-spatial-civilization-decision="true"

      data-decision-state={decision.decisionState}

      data-decision-confidence={decision.decisionConfidence}
    ></group>
  );
}
