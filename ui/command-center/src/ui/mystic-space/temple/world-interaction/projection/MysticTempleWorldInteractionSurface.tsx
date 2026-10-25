import { MysticTempleWorldInteractionRuntime } from "../runtime/MysticTempleWorldInteractionRuntime";

interface Props {
  worldActivity?: number;

  presence?: number;

  intelligence?: number;
}

export function MysticTempleWorldInteractionSurface({
  worldActivity = 0.9,

  presence = 0.9,

  intelligence = 0.9,
}: Props) {
  const interaction = new MysticTempleWorldInteractionRuntime().respond(
    worldActivity,

    presence,

    intelligence,
  );

  return (
    <div
      data-temple-world-interaction="true"

      data-interaction-state={interaction.interactionState}

      data-world-activity={interaction.worldActivity}
    >
      <div>World Resonance</div>
    </div>
  );
}
