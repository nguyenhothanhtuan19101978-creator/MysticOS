export class RealityMemoryPersistenceAdapter {
  connect(runtime: any) {
    return {
      connected: true,

      runtime,

      timestamp: Date.now(),
    };
  }
}
