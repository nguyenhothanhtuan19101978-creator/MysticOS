/**
 * MCK-AUTO-017.2
 *
 * Development Memory Store v0.1
 *
 * Responsibility:
 * - Maintain development memory records
 * - Provide primitive storage operations
 *
 * Non-responsibility:
 * - No intelligence
 * - No persistence
 * - No governance
 */

import type {
  DevelopmentMemoryRecord,
} from "./DevelopmentMemoryContract";

export class DevelopmentMemoryStore {
  private readonly records: DevelopmentMemoryRecord[] = [];

  add(record: DevelopmentMemoryRecord): void {
    this.records.push(record);
  }

  getAll(): DevelopmentMemoryRecord[] {
    return [...this.records];
  }

  findById(
    id: string,
  ): DevelopmentMemoryRecord | undefined {
    return this.records.find(
      (record) => record.id === id,
    );
  }

  remove(id: string): boolean {
    const index = this.records.findIndex(
      (record) => record.id === id,
    );

    if (index === -1) {
      return false;
    }

    this.records.splice(index, 1);

    return true;
  }

  clear(): void {
    this.records.length = 0;
  }

  count(): number {
    return this.records.length;
  }
}