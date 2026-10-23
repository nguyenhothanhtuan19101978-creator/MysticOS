import type {
 RealityEvolutionVerificationState
} from "./RealityEvolutionVerificationState";


export class RealityEvolutionVerificationProvider {


 private readonly state:
 RealityEvolutionVerificationState;


 constructor(
 state:RealityEvolutionVerificationState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
