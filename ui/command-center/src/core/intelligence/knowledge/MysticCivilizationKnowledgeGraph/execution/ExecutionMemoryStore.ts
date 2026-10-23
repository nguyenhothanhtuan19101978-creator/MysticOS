import type {
ExecutionResult
} from "./ExecutionResult";


export class ExecutionMemoryStore {


private history:
ExecutionResult[]=[];



record(
result:ExecutionResult
){

this.history.push(
result
);

}



all(){

return this.history;

}


}
