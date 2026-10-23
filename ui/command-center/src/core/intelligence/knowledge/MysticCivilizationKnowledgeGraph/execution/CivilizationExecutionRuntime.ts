import {
ExecutionEngine
} from "./ExecutionEngine";


import {
ExecutionMemoryStore
} from "./ExecutionMemoryStore";


export class CivilizationExecutionRuntime {


private engine =
new ExecutionEngine();


private memory =
new ExecutionMemoryStore();



run(
context:any
){

const result =
this.engine.execute(
context
);


this.memory.record(
result
);


return result;

}



history(){

return this.memory.all();

}


}
