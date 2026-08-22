import type {
CivilizationPlan
} from "./CivilizationPlan";


export class PlanningMemoryStore {


private plans:
CivilizationPlan[]=[];



store(
plan:CivilizationPlan
){

this.plans.push(
plan
);

}



all(){

return this.plans;

}


}
