import { RealitySpatialCivilizationCommandCenterRuntime } from "../runtime/RealitySpatialCivilizationCommandCenterRuntime";

interface Props {
  civilization?: number;

  intelligence?: number;

  evidence?: number;
}

export function RealitySpatialCivilizationCommandCenterProjection({
  civilization = 0.9,

  intelligence = 0.9,

  evidence = 0.9,
}: Props) {
  const command =
    new RealitySpatialCivilizationCommandCenterRuntime().integrate(
      civilization,

      intelligence,

      evidence,
    );

  return (
    <group
      data-spatial-civilization-command-center="true"

      data-command-state={command.commandCenterState}

      data-command-readiness={command.civilizationReadiness}
    ></group>
  );
}
