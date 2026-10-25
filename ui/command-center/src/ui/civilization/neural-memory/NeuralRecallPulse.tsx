import { CurrentNeuralMemorySync } from "./NeuralMemorySyncState";

export function NeuralRecallPulse() {
  return (
    <div
      data-testid="neural-recall-pulse"

      className="neural-recall-pulse"
    >
      ðŸ§  Neural Memory Recall
      <div>
        Status:
        {CurrentNeuralMemorySync.status}
      </div>
      <div>
        Signal:
        {CurrentNeuralMemorySync.neuralSignal}
      </div>
      <div>
        Sync:
        {CurrentNeuralMemorySync.synchronizationLevel}%
      </div>
    </div>
  );
}
