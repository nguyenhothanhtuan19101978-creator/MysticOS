import type { TempleInteractionMemoryRecord } from "./TempleInteractionMemoryContract";

class TempleInteractionMemoryLayer {
  private records: TempleInteractionMemoryRecord[] = [];

  record(entry: TempleInteractionMemoryRecord) {
    this.records.push(entry);

    return entry;
  }

  latest() {
    return this.records[this.records.length - 1];
  }

  history() {
    return [...this.records];
  }

  clear() {
    this.records = [];
  }
}

export const templeInteractionMemoryLayer = new TempleInteractionMemoryLayer();
