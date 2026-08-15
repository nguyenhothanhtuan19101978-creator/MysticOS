import { ExecutionAuditRepository }
from "../ExecutionAuditRepository";


import { OperationalExecutionAuditService }
from "../OperationalExecutionAuditService";


export function OperationalExecutionAuditServiceTest(){


const repository =
new ExecutionAuditRepository();


const service =
new OperationalExecutionAuditService(repository);



service.record({

auditId:"audit-001",

requestId:"execution-001",

governanceDecisionId:"governance-001",

commandId:"command-001",

status:"CREATED",

timestamp:new Date().toISOString()

});



if(
repository.all().length!==1
){

throw new Error(
"Audit failed"
);

}


return
"Operational Execution Audit PASS";


}
