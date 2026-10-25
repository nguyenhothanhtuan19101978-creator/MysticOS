import { RealityWorldAdaptationFeedbackRuntime } from "./RealityWorldAdaptationFeedbackRuntime";

export function RealityWorldAdaptationFeedbackProjection() {
  const runtime = new RealityWorldAdaptationFeedbackRuntime();

  const feedback = runtime.evaluate();

  return (
    <group
      data-adaptation-feedback="true"

      data-environment-state={feedback.environmentState}

      data-adaptation-score={feedback.adaptationScore}

      data-feedback-signal={feedback.feedbackSignal}
    >
      <pointLight intensity={feedback.adaptationScore} />
    </group>
  );
}
