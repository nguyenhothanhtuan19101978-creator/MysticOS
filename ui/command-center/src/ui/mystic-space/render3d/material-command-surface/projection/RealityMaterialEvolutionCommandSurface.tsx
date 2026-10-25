import { RealityMaterialEvolutionCommandRuntime } from "../runtime/RealityMaterialEvolutionCommandRuntime";

interface Props {
  resonance?: number;

  environment?: number;
}

export function RealityMaterialEvolutionCommandSurface({
  resonance = 0.8,

  environment = 0.8,
}: Props) {
  const state = new RealityMaterialEvolutionCommandRuntime().generate(
    resonance,
    environment,
  );

  return (
    <group
      data-material-command="true"

      data-material-phase={state.materialPhase}

      data-evolution-command={state.evolutionCommand}

      data-confidence={state.confidence}
    ></group>
  );
}
