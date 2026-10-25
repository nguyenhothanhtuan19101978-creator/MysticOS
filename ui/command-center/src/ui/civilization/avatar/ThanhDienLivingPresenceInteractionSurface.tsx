/**
 * MCK-CONSCIOUSNESS-127.35
 *
 * MYSTICOS Living Presence Interaction Surface
 */

export interface Props {
  mode: string;

  intensity: number;
}

export function ThanhDienLivingPresenceInteractionSurface({
  mode,
  intensity,
}: Props) {
  return (
    <div
      data-testid="thanhdien-living-presence-interaction"
      className="thanhdien-living-presence-interaction"
    >
      <h3>MYSTICOS Living Presence</h3>

      <div>
        Mode:
        {mode}
      </div>

      <div>
        Intensity:
        {intensity}
      </div>
    </div>
  );
}
