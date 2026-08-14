import { OperationalMemoryRecord } from "../domain/OperationalMemoryRecord";


export class OperationalMemoryRepository {


private records:OperationalMemoryRecord[]=[];


save(
 record:OperationalMemoryRecord
){

 this.records.push(record);

}


all(){

 return this.records;

}


}
