import type { Knowledge } from "../model/Knowledge";
import { KnowledgeStore } from "../storage/KnowledgeStore";

export class KnowledgeAPI {
  private store: KnowledgeStore;

  constructor(store: KnowledgeStore) {
    this.store = store;
  }

  latest(): Knowledge | undefined {
    const items = this.store.all();
    return items.at(-1);
  }

  all(): Knowledge[] {
    return this.store.all();
  }

  find(id: string): Knowledge | undefined {
    return this.store.find(id);
  }

  save(item: Knowledge): void {
    this.store.save(item);
  }
}