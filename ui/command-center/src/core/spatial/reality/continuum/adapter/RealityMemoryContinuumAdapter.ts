import type { RealityMemoryContinuumState } from "../RealityMemoryContinuumState";

export class RealityMemoryContinuumAdapter {
  static adapt(state: RealityMemoryContinuumState) {
    return {
      civilizationId: state.civilizationId,
      continuity: state.continuity,
      knowledgeLevel: state.knowledgeLevel,
      timestamp: state.timestamp,
    };
  }
}
