import type {
 RealityEvolutionExecutionState
} from "./RealityEvolutionExecutionState";


export class RealityEvolutionExecutionProvider {


 private readonly state:
 RealityEvolutionExecutionState;


 constructor(
 state:RealityEvolutionExecutionState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
