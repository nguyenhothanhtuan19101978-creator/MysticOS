export class RealityMemoryWorldStateSync {
  connect(memoryRuntime: any) {
    return {
      connected: true,

      runtime: memoryRuntime,

      channel: "living-world-memory",
    };
  }
}
