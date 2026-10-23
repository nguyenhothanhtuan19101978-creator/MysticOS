import type {
 RealityEvolutionReflectionState
} from "./RealityEvolutionReflectionState";


export class RealityEvolutionReflectionProvider {


 private readonly state:
 RealityEvolutionReflectionState;


 constructor(
 state:RealityEvolutionReflectionState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
