import { RealitySpatialConsciousnessPresenceRuntime } from "../runtime/RealitySpatialConsciousnessPresenceRuntime";

interface Props {
  consciousness?: number;

  resonance?: number;
}

export function RealitySpatialConsciousnessPresenceProjection({
  consciousness = 0.9,

  resonance = 0.9,
}: Props) {
  const presence = new RealitySpatialConsciousnessPresenceRuntime().bind(
    consciousness,

    resonance,
  );

  return (
    <group
      data-consciousness-presence="true"

      data-binding-state={presence.bindingState}

      data-presence-intensity={presence.presenceIntensity}
    ></group>
  );
}
