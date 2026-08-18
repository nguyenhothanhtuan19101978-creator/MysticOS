export interface RepairRecord {


 id:string;


 issue:string;


 action:string;


 status:
 "SUCCESS"
 |
 "FAILED";


 timestamp:string;

}



export class RepairHistoryStore {


 private records:
 RepairRecord[]=[];



 save(
  record:RepairRecord
 ){

  this.records.push(record);

 }



 list(){

  return this.records;

 }


}