import type {
 RealityEvolutionSimulationState
} from "./RealityEvolutionSimulationState";


export class RealityEvolutionSimulationProvider {


 private state:
 RealityEvolutionSimulationState;


 constructor(
 state:RealityEvolutionSimulationState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }


}
