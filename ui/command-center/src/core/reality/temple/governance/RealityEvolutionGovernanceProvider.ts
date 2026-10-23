import type {
 RealityEvolutionGovernanceState
} from "./RealityEvolutionGovernanceState";


export class RealityEvolutionGovernanceProvider {


 private readonly state:
 RealityEvolutionGovernanceState;


 constructor(
 state:RealityEvolutionGovernanceState
 ){

 this.state=state;

 }


 provide(){

 return this.state;

 }

}
