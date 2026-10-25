import { NeuralRecallPulse } from "./NeuralRecallPulse";

import { MemoryEncodingEngine } from "./MemoryEncodingEngine";

export function CivilizationNeuralMemorySync() {
  const encoded = MemoryEncodingEngine().encode();

  return (
    <section
      data-testid="civilization-neural-memory-sync"

      className="civilization-neural-memory-sync"
    >
      <h2>ðŸ§  Civilization Neural Memory Synchronization</h2>

      <NeuralRecallPulse />

      <div>
        Memory:
        {encoded.source}
      </div>

      <div>
        Signal:
        {encoded.signal}
      </div>
    </section>
  );
}
