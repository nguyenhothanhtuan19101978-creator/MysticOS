import type { OperationalExecutionAuditRecord }
from "./OperationalExecutionAuditRecord";


import { ExecutionAuditRepository }
from "./ExecutionAuditRepository";


export class OperationalExecutionAuditService {


constructor(

private repository:
ExecutionAuditRepository

){}



record(

audit:
OperationalExecutionAuditRecord

){

this.repository.save(audit);

}


}

