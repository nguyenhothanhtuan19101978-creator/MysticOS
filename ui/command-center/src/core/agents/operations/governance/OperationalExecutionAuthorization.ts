export interface OperationalExecutionAuthorization {


id:string;


agentId:string;


decision:
| "ALLOW"
| "REVIEW"
| "DENY";


reason:string;


governancePassed:boolean;


}

