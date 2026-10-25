import { RealitySpatialIntelligenceFeedbackRuntime } from "../runtime/RealitySpatialIntelligenceFeedbackRuntime";

interface Props {
  decision?: string;

  adaptation?: number;

  environment?: number;
}

export function RealitySpatialIntelligenceFeedbackProjection({
  decision = "AUTONOMOUS_ADAPT",

  adaptation = 0.9,

  environment = 0.9,
}: Props) {
  const feedback = new RealitySpatialIntelligenceFeedbackRuntime().process(
    decision,

    adaptation,

    environment,
  );

  return (
    <group
      data-spatial-feedback-loop="true"

      data-loop-state={feedback.loopState}

      data-evolution-score={feedback.evolutionScore}
    ></group>
  );
}
