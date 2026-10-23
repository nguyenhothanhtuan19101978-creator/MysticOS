import type {
 RealityEvolutionIntentState
} from "./RealityEvolutionIntentState";


export class RealityEvolutionIntentProvider {


 private readonly state:
 RealityEvolutionIntentState;


 constructor(
 state:RealityEvolutionIntentState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
