export class RealityMemoryWorldStateAdapter {
  apply(
    state: any,

    world: any,
  ) {
    return {
      ...world,

      memoryState: state,

      synchronized: true,
    };
  }
}
