import type {
 RealityEvolutionOptimizationState
} from "./RealityEvolutionOptimizationState";


export class RealityEvolutionOptimizationProvider {


 private readonly state:
 RealityEvolutionOptimizationState;


 constructor(
 state:RealityEvolutionOptimizationState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
