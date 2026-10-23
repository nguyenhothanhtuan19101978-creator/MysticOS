import type {
 MemoryRecord
} from "../contracts/MemoryRecordContract";


export class MemoryStore {


private records:
MemoryRecord[]=[];


remember(
record:MemoryRecord
){

this.records.push(record);

}


all(){

return this.records;

}


}
