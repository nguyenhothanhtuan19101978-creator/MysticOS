export interface OperationalExecutionState {


executionId:string;


status:
| "READY"
| "RUNNING"
| "COMPLETE"
| "BLOCKED";


intelligenceScore:number;


}

