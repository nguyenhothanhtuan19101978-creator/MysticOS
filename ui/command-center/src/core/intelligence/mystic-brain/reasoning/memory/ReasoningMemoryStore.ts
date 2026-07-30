import type {
  ReasoningMemoryRecord
} from "./ReasoningMemoryRecord";


export class ReasoningMemoryStore {


  private records:
    ReasoningMemoryRecord[] = [];


  save(
    record:
      ReasoningMemoryRecord
  ): void {

    this.records.push(record);

  }


  getHistory():
    ReasoningMemoryRecord[] {

    return [
      ...this.records
    ];

  }


  getLatest():
    ReasoningMemoryRecord | undefined {

    return this.records[
      this.records.length - 1
    ];

  }

}
