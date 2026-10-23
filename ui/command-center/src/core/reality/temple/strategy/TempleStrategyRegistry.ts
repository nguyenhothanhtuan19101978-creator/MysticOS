
import type {
TempleStrategyPlan
}
from "./TempleStrategyPlan";


export class TempleStrategyRegistry {


private plans:
TempleStrategyPlan[];



constructor(){

this.plans=[];

}



register(
plan:TempleStrategyPlan
){

this.plans.push(
plan
);

}



list(){

return this.plans;

}


}

