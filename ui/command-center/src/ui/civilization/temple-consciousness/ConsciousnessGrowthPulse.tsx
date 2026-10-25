import { CurrentTempleConsciousness } from "./TempleConsciousnessState";

export function ConsciousnessGrowthPulse() {
  return (
    <div
      data-testid="consciousness-growth-pulse"

      className="consciousness-growth-pulse"
    >
      âœ¨ Temple Consciousness Growth
      <div>
        Status:
        {CurrentTempleConsciousness.status}
      </div>
      <div>
        Evolution:
        {CurrentTempleConsciousness.evolutionLevel}
      </div>
      <div>
        Awareness:
        {CurrentTempleConsciousness.adaptiveAwareness}%
      </div>
    </div>
  );
}
