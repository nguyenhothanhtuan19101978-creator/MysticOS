import type {
 RealityEvolutionGovernanceContract
} from "../governance/RealityEvolutionGovernanceContract";


import type {
 RealityEvolutionExecutionContract
} from "./RealityEvolutionExecutionContract";


export class RealityEvolutionExecutionAdapter {


 adapt(
 governance:
 RealityEvolutionGovernanceContract
 ):
 RealityEvolutionExecutionContract {


 const authorized =
 governance.executionAllowed;


 return {

    executionId:
        crypto.randomUUID(),


    status:
        authorized
        ? "ready"
        : "blocked",


    action:
        authorized
        ? "evolve_reality_state"
        : "none",


    authorized,


    timestamp:
        Date.now()

 };


 }


}
