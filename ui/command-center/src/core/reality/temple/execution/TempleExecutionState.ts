
export interface TempleExecutionState {


taskId:string;


status:

"CREATED"
|
"RUNNING"
|
"COMPLETED"
|
"FAILED";


progress:number;


timestamp:number;


}

