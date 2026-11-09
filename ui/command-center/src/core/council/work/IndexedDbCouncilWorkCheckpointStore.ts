import type {
  CouncilWorkCheckpoint,
  CouncilWorkCheckpointStore,
} from "./CouncilWorkCheckpointContract";
import type { CouncilWorkIntentClaim } from "./CouncilWorkIntentSource";
import { IndexedDbCouncilWorkIntentQueue } from "./IndexedDbCouncilWorkIntentQueue";
import { BrowserLocalStorageCouncilWorkCheckpointStore } from "./BrowserLocalStorageCouncilWorkCheckpointStore";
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
  private readonly legacyStore?: BrowserLocalStorageCouncilWorkCheckpointStore;

  constructor(
    queue: IndexedDbCouncilWorkIntentQueue,
    serializer: CouncilWorkCheckpointSerializer = new JsonCouncilWorkCheckpointSerializer(),
    legacyStore?: BrowserLocalStorageCouncilWorkCheckpointStore,
  ) {
    this.queue = queue;
    this.serializer = serializer;
    this.legacyStore = legacyStore;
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
    if (serialized !== null) return this.serializer.deserialize(serialized);

    // One-time migration preserves an interrupted checkpoint from the previous
    // localStorage-backed production store without persisting credentials.
    const legacy = await this.legacyStore?.loadActive();
    if (legacy === null || legacy === undefined) return null;
    await this.queue.saveCheckpoint(this.serializer.serialize(legacy));
    return legacy;
  }
}
