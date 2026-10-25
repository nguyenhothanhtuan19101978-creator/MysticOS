import { RealitySpatialDecisionAdaptationRuntime } from "../runtime/RealitySpatialDecisionAdaptationRuntime";

interface Props {
  intelligence?: number;

  memory?: number;

  environment?: number;
}

export function RealitySpatialDecisionAdaptationProjection({
  intelligence = 0.9,

  memory = 0.9,

  environment = 0.9,
}: Props) {
  const state = new RealitySpatialDecisionAdaptationRuntime().adapt(
    intelligence,

    memory,

    environment,
  );

  return (
    <group
      data-spatial-decision-adaptation="true"

      data-action={state.decisionAction}

      data-confidence={state.confidence}
    ></group>
  );
}
