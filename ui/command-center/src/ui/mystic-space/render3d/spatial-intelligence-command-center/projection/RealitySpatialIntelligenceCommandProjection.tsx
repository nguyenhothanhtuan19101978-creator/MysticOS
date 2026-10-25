import { RealitySpatialIntelligenceCommandRuntime } from "../runtime/RealitySpatialIntelligenceCommandRuntime";

interface Props {
  awareness?: number;

  intelligence?: number;

  evidence?: number;
}

export function RealitySpatialIntelligenceCommandProjection({
  awareness = 0.9,

  intelligence = 0.9,

  evidence = 0.9,
}: Props) {
  const command = new RealitySpatialIntelligenceCommandRuntime().integrate(
    awareness,

    intelligence,

    evidence,
  );

  return (
    <group
      data-spatial-command-center="true"

      data-command-mode={command.commandMode}

      data-readiness={command.readiness}
    ></group>
  );
}
