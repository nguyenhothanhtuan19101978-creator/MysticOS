import { RealitySpatialConsciousnessCommandRuntime } from "../runtime/RealitySpatialConsciousnessCommandRuntime";

interface Props {
  intelligence?: number;

  evolution?: number;

  presence?: number;
}

export function RealitySpatialConsciousnessCommandProjection({
  intelligence = 0.9,

  evolution = 0.9,

  presence = 0.9,
}: Props) {
  const command = new RealitySpatialConsciousnessCommandRuntime().activate(
    intelligence,

    evolution,

    presence,
  );

  return (
    <group
      data-spatial-consciousness-command-center="true"

      data-command-state={command.commandState}

      data-command-readiness={command.commandReadiness}
    ></group>
  );
}
