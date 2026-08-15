import type { OperationalExecutionAuditRecord }
from "./OperationalExecutionAuditRecord";


export class ExecutionAuditRepository {


private records:
OperationalExecutionAuditRecord[]=[];



save(
record:OperationalExecutionAuditRecord
){

this.records.push(record);

}



all(){

return this.records;

}


}
