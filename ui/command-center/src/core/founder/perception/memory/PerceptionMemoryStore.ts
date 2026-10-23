import type {
  PerceptionMemoryRecord
} from "./PerceptionMemoryRecord";


export class PerceptionMemoryStore {

  private history:
    PerceptionMemoryRecord[] = [];


  save(
    record: PerceptionMemoryRecord
  ): void {

    this.history.push(record);
  }


  getHistory():
    PerceptionMemoryRecord[] {

    return [
      ...this.history
    ];
  }
}
