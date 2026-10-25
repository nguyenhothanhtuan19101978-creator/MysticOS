import { CivilizationEvolutionState } from "./EvolutionState";

export function EvolutionPulse() {
  return (
    <div
      data-testid="evolution-pulse"

      className="evolution-pulse"
    >
      ðŸš€ Evolution Pulse
      <div>
        Stage:
        {CivilizationEvolutionState.stage}
      </div>
      <div>
        Level:
        {CivilizationEvolutionState.evolutionLevel}%
      </div>
      <div>
        Next:
        {CivilizationEvolutionState.nextEvolution}
      </div>
    </div>
  );
}
