import { SpatialAwarenessPulse } from "./SpatialAwarenessPulse";

import { RealitySignalAnalysis } from "./RealitySignalMatrix";

export function CivilizationRealityAwarenessMatrix() {
  const matrix = RealitySignalAnalysis();

  return (
    <section
      data-testid="civilization-reality-awareness-matrix"

      className="civilization-reality-awareness-matrix"
    >
      <h2>ðŸŒŒ Civilization Reality Awareness Matrix</h2>

      <SpatialAwarenessPulse />

      <div>
        Reality Signals:
        {matrix.signals}
      </div>

      <div>
        Perception Level:
        {matrix.awareness}%
      </div>
    </section>
  );
}
