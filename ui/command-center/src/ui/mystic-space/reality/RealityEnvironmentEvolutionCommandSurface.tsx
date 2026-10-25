import { RealityEnvironmentEvolutionCommandRuntime } from "../render3d/runtime/RealityEnvironmentEvolutionCommandRuntime";

export function RealityEnvironmentEvolutionCommandSurface() {
  const runtime = new RealityEnvironmentEvolutionCommandRuntime();

  const state = runtime.create();

  return (
    <section
      data-environment-evolution-command="true"

      data-phase={state.evolutionPhase}

      data-state={state.autonomousState}
    >
      <h3>Reality Environment Evolution Command</h3>

      <div>
        Environment:
        {state.environmentId}
      </div>

      <div>
        Adaptation:
        {state.adaptationLevel}
      </div>

      <div>
        Status:
        {state.autonomousState}
      </div>
    </section>
  );
}
