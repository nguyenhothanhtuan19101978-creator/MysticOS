import type {
  MemoryRecord
} from "./MemoryRecord";

export class MemoryStore {

  private memories: MemoryRecord[] = [];

  add(
    memory: MemoryRecord
  ): MemoryRecord {

    this.memories.push(memory);

    return memory;

  }

  save(
    memory: MemoryRecord
  ): MemoryRecord {

    return this.add(memory);

  }

  get(
    id: string
  ): MemoryRecord | undefined {

    return this.memories.find(
      memory => memory.id === id
    );

  }

  find(
    predicate: (
      memory: MemoryRecord
    ) => boolean
  ): MemoryRecord[] {

    return this.memories.filter(predicate);

  }

  all(): MemoryRecord[] {

    return [...this.memories];

  }

  getAll(): MemoryRecord[] {

    return this.all();

  }

  count(): number {

    return this.memories.length;

  }

  clear(): void {

    this.memories = [];

  }

}