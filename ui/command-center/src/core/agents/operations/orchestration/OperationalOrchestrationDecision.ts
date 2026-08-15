export interface OperationalOrchestrationDecision {


intelligenceId:string;


status:
| "READY"
| "REVIEW";


governanceRequired:boolean;


}

