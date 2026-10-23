import {
PlanningEngine
} from "./PlanningEngine";


import {
PlanningMemoryStore
} from "./PlanningMemoryStore";


export class AutonomousPlanningRuntime {


private engine =
new PlanningEngine();


private memory =
new PlanningMemoryStore();



plan(
context:any
){

const result =
this.engine.createPlan(
context
);


this.memory.store(
result
);


return result;

}



history(){

return this.memory.all();

}


}
