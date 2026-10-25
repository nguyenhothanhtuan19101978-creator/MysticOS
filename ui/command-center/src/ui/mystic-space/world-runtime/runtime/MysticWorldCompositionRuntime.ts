export class MysticWorldCompositionRuntime {
  bind() {
    return {
      worldId: "mystic-world",

      surfaceMounted: true,

      compositionReady: true,

      timestamp: Date.now(),
    };
  }
}
