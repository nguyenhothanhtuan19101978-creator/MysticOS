import { RealityMaterialEvolutionEngine } from "../engines/RealityMaterialEvolutionEngine";

export function RealityMaterialEvolutionProjection() {
  const state = new RealityMaterialEvolutionEngine().generate();

  return (
    <group
      data-material-evolution="true"

      data-material-phase={state.materialPhase}

      data-energy-intensity={state.energyIntensity}
    ></group>
  );
}
