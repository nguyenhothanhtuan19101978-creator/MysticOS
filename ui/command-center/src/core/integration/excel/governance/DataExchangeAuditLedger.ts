export interface DataExchangeAuditRecord {

  operation: string;

  domain: string;

  timestamp: string;

  approved: boolean;

}


export class DataExchangeAuditLedger {


  private records:
    DataExchangeAuditRecord[] = [];


  append(
    record: DataExchangeAuditRecord
  ) {

    this.records.push(record);

  }


  getAll(){

    return [
      ...this.records
    ];

  }

}