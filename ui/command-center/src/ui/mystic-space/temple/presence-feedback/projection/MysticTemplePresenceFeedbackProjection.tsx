import { MysticTemplePresenceFeedbackRuntime } from "../runtime/MysticTemplePresenceFeedbackRuntime";

interface Props {
  presence?: number;

  memory?: number;

  environment?: number;
}

export function MysticTemplePresenceFeedbackProjection({
  presence = 0.9,

  memory = 0.9,

  environment = 0.9,
}: Props) {
  const feedback = new MysticTemplePresenceFeedbackRuntime().evaluate(
    presence,

    memory,

    environment,
  );

  return (
    <div
      data-temple-presence-feedback="true"

      data-feedback-state={feedback.feedbackState}

      data-response-level={feedback.responseLevel}
    ></div>
  );
}
