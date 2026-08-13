import type {
 RealityEvolutionLearningState
} from "./RealityEvolutionLearningState";


export class RealityEvolutionLearningProvider {


 private readonly state:
 RealityEvolutionLearningState;


 constructor(
 state:RealityEvolutionLearningState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
