export interface OperationalExecutionAudit {


executionId:string;


agentId:string;


timestamp:string;


status:
| "EXECUTED"
| "BLOCKED";


}

