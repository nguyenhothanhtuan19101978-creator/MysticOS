export interface OperationalIntelligenceAgentIdentity {


agentId:string;


name:string;


domain:string;


role:string;


autonomy:
| "ADVISORY_ONLY"
| "ASSISTED"
| "AUTONOMOUS";


status:
| "ACTIVE"
| "SUSPENDED";


}
