import { CivilizationNeuralSignals } from "./NeuralSignalState";

import { SignalPulse } from "./SignalPulse";

export function CivilizationNeuralVisualization() {
  return (
    <section
      data-testid="civilization-neural-visualization"

      className="civilization-neural-visualization"
    >
      <h2>âš¡ Civilization Neural Signal Flow</h2>

      {CivilizationNeuralSignals.map((signal, index) => (
        <SignalPulse
          key={index}

          signal={signal}
        />
      ))}
    </section>
  );
}
