import type {
 RealityEvolutionContinuityContract
} from "../continuity/RealityEvolutionContinuityContract";


import type {
 RealityEvolutionIdentityContract
} from "./RealityEvolutionIdentityContract";


export class RealityEvolutionIdentityAdapter {


 adapt(
 continuity:
 RealityEvolutionContinuityContract
 ):
 RealityEvolutionIdentityContract {


 return {


    identityId:
        crypto.randomUUID(),


    evolutionStage:
        continuity.currentState,


    maturityLevel:
        continuity.currentState,


    continuity:
        continuity.continuityId,


    active:
        continuity.preserved

 };


 }


}
