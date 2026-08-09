import type { Knowledge } from "../model/Knowledge";

export class KnowledgeStore {
  private items: Knowledge[] = [];

  save(item: Knowledge): void {
    this.items.push(item);
  }

  load(): Knowledge[] {
    return [...this.items];
  }

  find(id: string): Knowledge | undefined {
    return this.items.find(item => item.id === id);
  }

  all(): Knowledge[] {
    return [...this.items];
  }
}
