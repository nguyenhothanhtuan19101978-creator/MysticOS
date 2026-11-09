import type {
  CouncilWorkCheckpoint,
  CouncilWorkCheckpointStore,
} from "./CouncilWorkCheckpointContract";
import type { CouncilWorkIntentClaim } from "./CouncilWorkIntentSource";
import { IndexedDbCouncilWorkIntentQueue } from "./IndexedDbCouncilWorkIntentQueue";
import {
  JsonCouncilWorkCheckpointSerializer,
  type CouncilWorkCheckpointSerializer,
} from "./JsonCouncilWorkCheckpointSerializer";

/** Checkpoints share the queue database so claim fencing and writes are atomic. */
export class IndexedDbCouncilWorkCheckpointStore
  implements CouncilWorkCheckpointStore
{
  private readonly queue: IndexedDbCouncilWorkIntentQueue;
  private readonly serializer: CouncilWorkCheckpointSerializer;

  constructor(
    queue: IndexedDbCouncilWorkIntentQueue,
    serializer: CouncilWorkCheckpointSerializer = new JsonCouncilWorkCheckpointSerializer(),
  ) {
    this.queue = queue;
    this.serializer = serializer;
  }

  async save(checkpoint: CouncilWorkCheckpoint): Promise<void> {
    await this.queue.saveCheckpoint(this.serializer.serialize(checkpoint));
  }

  async saveFenced(
    checkpoint: CouncilWorkCheckpoint,
    claim: CouncilWorkIntentClaim,
  ): Promise<boolean> {
    const serialized = this.serializer.serialize(checkpoint);
    return this.queue.saveCheckpointIfClaimCurrent(claim, serialized);
  }

  async loadActive(): Promise<CouncilWorkCheckpoint | null> {
    const serialized = await this.queue.loadCheckpoint();
    return serialized === null ? null : this.serializer.deserialize(serialized);
  }
}
