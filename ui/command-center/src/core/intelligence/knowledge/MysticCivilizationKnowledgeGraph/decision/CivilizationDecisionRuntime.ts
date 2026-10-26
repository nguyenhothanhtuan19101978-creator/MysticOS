import { IntelligenceDecisionEngine } from "./IntelligenceDecisionEngine";
import type { DecisionContext } from "./DecisionContext";


import {
DecisionMemoryStore
} from "./DecisionMemoryStore";


export class CivilizationDecisionRuntime {


private engine =
new IntelligenceDecisionEngine();


private memory =
new DecisionMemoryStore();



decide(
context:DecisionContext
){

const decision =
this.engine.evaluate(
context
);


this.memory.store(
decision
);


return decision;

}



history(){

return this.memory.all();

}


}
