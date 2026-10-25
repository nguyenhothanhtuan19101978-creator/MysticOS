import { RealityEnvironmentFeedbackRuntime } from "../runtime/RealityEnvironmentFeedbackRuntime";

interface Props {
  atmosphere?: number;

  energy?: number;

  adaptation?: number;
}

export function RealityEnvironmentFeedbackProjection({
  atmosphere = 0.8,

  energy = 0.8,

  adaptation = 0.5,
}: Props) {
  const feedback = new RealityEnvironmentFeedbackRuntime().generate(
    atmosphere,
    energy,
    adaptation,
  );

  return (
    <group
      data-environment-feedback="true"

      data-environment-health={feedback.environmentalHealth}

      data-world-response={feedback.worldResponse}

      data-evolution-signal={feedback.evolutionSignal}
    ></group>
  );
}
