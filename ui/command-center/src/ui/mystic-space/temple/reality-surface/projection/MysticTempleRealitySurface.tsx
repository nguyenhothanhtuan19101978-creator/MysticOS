import { MysticTempleRealitySurfaceRuntime } from "../runtime/MysticTempleRealitySurfaceRuntime";

export function MysticTempleRealitySurface() {
  const surface = new MysticTempleRealitySurfaceRuntime().manifest(
    "LIVING_TEMPLE",

    "MANIFESTED_SHELL",

    "LIVING_ATMOSPHERE",

    "INTELLIGENT_PRESENCE",
  );

  return (
    <div
      data-mystic-temple-reality-surface="true"

      data-manifestation-state={surface.manifestationState}
    >
      <div data-temple-title="true">ðŸ› ThÃ¡nh Äiá»‡n Tháº§n BÃ­</div>

      <div data-temple-core="true">â—‰</div>

      <div data-temple-presence="true">Living Intelligence Presence</div>
    </div>
  );
}
