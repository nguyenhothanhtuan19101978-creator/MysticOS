import { RealitySpatialConsciousnessRuntime } from "../runtime/RealitySpatialConsciousnessRuntime";

interface Props {
  awareness?: number;

  presence?: number;

  resonance?: number;
}

export function RealitySpatialConsciousnessProjection({
  awareness = 0.9,

  presence = 0.9,

  resonance = 0.9,
}: Props) {
  const state = new RealitySpatialConsciousnessRuntime().awaken(
    awareness,

    presence,

    resonance,
  );

  return (
    <group
      data-spatial-consciousness="true"

      data-consciousness-mode={state.consciousnessMode}

      data-awareness-level={state.awarenessLevel}

      data-resonance-level={state.resonanceLevel}
    ></group>
  );
}
