import type {
 RealityEvolutionExecutionContract
} from "../execution/RealityEvolutionExecutionContract";


import type {
 RealityEvolutionVerificationContract
} from "./RealityEvolutionVerificationContract";


export class RealityEvolutionVerificationAdapter {


 adapt(
 execution:
 RealityEvolutionExecutionContract
 ):
 RealityEvolutionVerificationContract {


 const verified =
    execution.authorized &&
    execution.status==="ready";


 return {

    verified,

    confidence:
        verified
        ? 100
        : 0,

    evidenceCount:
        verified
        ? 1
        : 0,


    verificationStatus:
        verified
        ? "VERIFIED"
        : "PENDING"

 };

 }

}
