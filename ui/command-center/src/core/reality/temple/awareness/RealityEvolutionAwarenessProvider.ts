import type {
 RealityEvolutionAwarenessState
} from "./RealityEvolutionAwarenessState";


export class RealityEvolutionAwarenessProvider {


 private readonly state:
 RealityEvolutionAwarenessState;


 constructor(
 state:RealityEvolutionAwarenessState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
