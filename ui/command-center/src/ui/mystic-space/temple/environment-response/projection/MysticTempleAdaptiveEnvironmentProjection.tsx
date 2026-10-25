import { MysticTempleEnvironmentResponseRuntime } from "../runtime/MysticTempleEnvironmentResponseRuntime";

interface Props {
  environment?: number;

  resonance?: number;

  presence?: number;
}

export function MysticTempleAdaptiveEnvironmentProjection({
  environment = 0.9,

  resonance = 0.9,

  presence = 0.9,
}: Props) {
  const response = new MysticTempleEnvironmentResponseRuntime().adapt(
    environment,

    resonance,

    presence,
  );

  return (
    <div
      data-temple-adaptive-environment="true"

      data-environment-state={response.responseState}

      data-adaptation-level={response.adaptationLevel}
    ></div>
  );
}
