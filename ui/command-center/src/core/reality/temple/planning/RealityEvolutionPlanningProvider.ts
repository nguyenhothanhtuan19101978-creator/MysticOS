import type {
 RealityEvolutionPlanningState
} from "./RealityEvolutionPlanningState";


export class RealityEvolutionPlanningProvider {


 private readonly state:
 RealityEvolutionPlanningState;


 constructor(
 state:RealityEvolutionPlanningState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
