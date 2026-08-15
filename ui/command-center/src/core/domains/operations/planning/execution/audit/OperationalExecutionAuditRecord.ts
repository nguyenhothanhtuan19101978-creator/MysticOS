export interface OperationalExecutionAuditRecord {


auditId:string;


requestId:string;


governanceDecisionId:string;


commandId:string;


status:
| "CREATED"
| "EXECUTED"
| "FAILED";


timestamp:string;


}
