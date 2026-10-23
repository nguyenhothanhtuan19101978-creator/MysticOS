import type {
  PerceptionGovernanceMemoryRecord
} from "./PerceptionGovernanceMemoryRecord";


export class PerceptionGovernanceMemoryStore {


  private records:
    PerceptionGovernanceMemoryRecord[] = [];


  save(
    record:
      PerceptionGovernanceMemoryRecord
  ): void {

    this.records.push(record);

  }


  getHistory():
    PerceptionGovernanceMemoryRecord[] {

    return [
      ...this.records
    ];

  }


  getLatest():
    PerceptionGovernanceMemoryRecord | undefined {

    return this.records[
      this.records.length - 1
    ];

  }

}
