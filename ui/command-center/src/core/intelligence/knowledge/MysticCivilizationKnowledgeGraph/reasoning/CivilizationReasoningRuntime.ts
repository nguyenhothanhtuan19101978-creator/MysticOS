import {
ReasoningEngine
} from "./ReasoningEngine";


import {
ReasoningMemoryStore
} from "./ReasoningMemoryStore";


export class CivilizationReasoningRuntime {


private engine =
new ReasoningEngine();


private memory =
new ReasoningMemoryStore();



reason(
rule:any
){

const inference =
this.engine.infer(
rule
);


this.memory.store(
inference
);


return inference;

}



insights(){

return this.memory.all();

}


}
