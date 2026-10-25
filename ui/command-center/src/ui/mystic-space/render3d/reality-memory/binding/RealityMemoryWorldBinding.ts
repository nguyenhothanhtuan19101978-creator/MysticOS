export class RealityMemoryWorldBinding {
  bind(memory: any) {
    return {
      worldMemoryConnected: true,

      source: memory,

      timestamp: Date.now(),
    };
  }
}
