import { CurrentNeuralMemorySync } from "./NeuralMemorySyncState";

export function MemoryEncodingEngine() {
  return {
    encode() {
      return {
        source: CurrentNeuralMemorySync.memorySource,

        signal: CurrentNeuralMemorySync.neuralSignal,

        status: CurrentNeuralMemorySync.status,
      };
    },
  };
}
