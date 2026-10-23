import type {
  CouncilWorkCheckpoint,
  CouncilWorkCheckpointStore,
} from "./CouncilWorkCheckpointContract";

export class InMemoryCouncilWorkCheckpointStore
  implements CouncilWorkCheckpointStore
{
  private active: CouncilWorkCheckpoint | null = null;

  async save(checkpoint: CouncilWorkCheckpoint): Promise<void> {
    this.active = checkpoint;
  }

  async loadActive(): Promise<CouncilWorkCheckpoint | null> {
    return this.active;
  }
}
