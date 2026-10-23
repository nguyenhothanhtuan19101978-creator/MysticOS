import type {
  DataAccessAuditRecord
} from "./DataAccessAuditRecord";


export class DataAccessAuditStore {


  private records:
    DataAccessAuditRecord[] = [];


  append(
    record: DataAccessAuditRecord
  ): void {

    this.records.push(record);

  }


  getRecords():
    DataAccessAuditRecord[] {

    return [
      ...this.records
    ];

  }

}
