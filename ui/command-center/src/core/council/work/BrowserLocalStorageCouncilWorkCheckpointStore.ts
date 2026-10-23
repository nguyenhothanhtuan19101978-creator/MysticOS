import type {
  CouncilWorkCheckpoint,
  CouncilWorkCheckpointStore,
} from "./CouncilWorkCheckpointContract";

import {
  JsonCouncilWorkCheckpointSerializer,
  type CouncilWorkCheckpointSerializer,
} from "./JsonCouncilWorkCheckpointSerializer";

export const COUNCIL_WORK_CHECKPOINT_STORAGE_KEY =
  "mysticos:council-work:active-checkpoint:v1";

export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export class BrowserLocalStorageCouncilWorkCheckpointStore
  implements CouncilWorkCheckpointStore
{
  private readonly storage: StringStorage;
  private readonly key: string;
  private readonly serializer: CouncilWorkCheckpointSerializer;

  constructor(
    storage: StringStorage,
    key = COUNCIL_WORK_CHECKPOINT_STORAGE_KEY,
    serializer: CouncilWorkCheckpointSerializer =
      new JsonCouncilWorkCheckpointSerializer(),
  ) {
    this.storage = storage;
    this.key = key;
    this.serializer = serializer;
  }

  async save(checkpoint: CouncilWorkCheckpoint): Promise<void> {
    // localStorage.setItem replaces one value atomically for this origin.
    // The serializer rejects SecurityContext and strips undocumented fields.
    const serialized = this.serializer.serialize(checkpoint);
    this.storage.setItem(this.key, serialized);
  }

  async loadActive(): Promise<CouncilWorkCheckpoint | null> {
    const serialized = this.storage.getItem(this.key);

    if (serialized === null) {
      return null;
    }

    // Malformed persisted state is surfaced and never trusted or silently erased.
    return this.serializer.deserialize(serialized);
  }
}
