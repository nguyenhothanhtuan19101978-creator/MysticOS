import type { Explanation } from "../model/Explanation";

export class ExplanationStore {
  private items: Explanation[] = [];

  save(item: Explanation): void {
    this.items.push(item);
  }

  load(): Explanation[] {
    return [...this.items];
  }

  find(id: string): Explanation | undefined {
    return this.items.find(item => item.id === id);
  }

  all(): Explanation[] {
    return [...this.items];
  }
}