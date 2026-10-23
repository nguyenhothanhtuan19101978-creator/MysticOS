import type {
 RealityEvolutionMaturityState
} from "./RealityEvolutionMaturityState";


export class RealityEvolutionMaturityProvider {


 private readonly state:
 RealityEvolutionMaturityState;


 constructor(
 state:RealityEvolutionMaturityState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
