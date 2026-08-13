import type {
 RealityEvolutionIdentityState
} from "./RealityEvolutionIdentityState";


export class RealityEvolutionIdentityProvider {


 private readonly state:
 RealityEvolutionIdentityState;


 constructor(
 state:RealityEvolutionIdentityState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
