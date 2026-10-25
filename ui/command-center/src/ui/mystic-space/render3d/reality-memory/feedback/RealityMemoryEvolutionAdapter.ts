export class RealityMemoryEvolutionAdapter {
  adapt(feedback: any) {
    return {
      memoryEvolutionEnabled: true,

      evolutionState: feedback,

      timestamp: Date.now(),
    };
  }
}
