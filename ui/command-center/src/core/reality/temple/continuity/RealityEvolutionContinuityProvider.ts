import type {
 RealityEvolutionContinuityState
} from "./RealityEvolutionContinuityState";


export class RealityEvolutionContinuityProvider {


 private readonly state:
 RealityEvolutionContinuityState;


 constructor(
 state:RealityEvolutionContinuityState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
