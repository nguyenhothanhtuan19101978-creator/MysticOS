import type { UIDesignMemoryRecord } from "../models/UIDesignMemoryRecord";

export class UIDesignMemoryRuntime {

  private memory: UIDesignMemoryRecord[] = [];

  record(record: UIDesignMemoryRecord) {
    this.memory.push(record);
  }

  query(category?: string) {
    if (!category) return this.memory;

    return this.memory.filter(
      item => item.category === category
    );
  }
}
