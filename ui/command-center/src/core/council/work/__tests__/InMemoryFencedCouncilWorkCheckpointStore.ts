import type {
  CouncilWorkCheckpoint,
  CouncilWorkCheckpointStore,
} from "../CouncilWorkCheckpointContract";
import type {
  CouncilWorkIntentClaim,
  CouncilWorkIntentSource,
} from "../CouncilWorkIntentSource";

/**
 * Test-only checkpoint fixture. It checks current ownership through renew();
 * it does not provide atomic IndexedDB fencing.
 */
export class InMemoryFencedCouncilWorkCheckpointStore
  implements CouncilWorkCheckpointStore
{
  private active: CouncilWorkCheckpoint | null = null;

  private readonly intentSource: CouncilWorkIntentSource;

  constructor(intentSource: CouncilWorkIntentSource) {
    this.intentSource = intentSource;
  }

  async save(checkpoint: CouncilWorkCheckpoint): Promise<void> {
    this.active = checkpoint;
  }

  async saveFenced(
    checkpoint: CouncilWorkCheckpoint,
    claim: CouncilWorkIntentClaim,
  ): Promise<boolean> {
    const renew = this.intentSource.renew;
    if (!renew) return false;
    const ownsClaim = await renew.call(this.intentSource, claim, 60_000);
    if (!ownsClaim) return false;
    this.active = checkpoint;
    return true;
  }

  async loadActive(): Promise<CouncilWorkCheckpoint | null> {
    return this.active;
  }
}
