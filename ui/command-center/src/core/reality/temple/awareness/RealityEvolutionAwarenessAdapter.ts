import type {
 RealityEvolutionIdentityContract
} from "../identity/RealityEvolutionIdentityContract";


import type {
 RealityEvolutionAwarenessContract
} from "./RealityEvolutionAwarenessContract";


export class RealityEvolutionAwarenessAdapter {


 adapt(
 identity:
 RealityEvolutionIdentityContract
 ):
 RealityEvolutionAwarenessContract {


 const active =
    identity.active;


 return {


    awarenessId:
        crypto.randomUUID(),


    evolutionStage:
        identity.evolutionStage,


    maturity:
        identity.maturityLevel,


    identity:
        identity.identityId,


    awarenessLevel:
        active
        ? 100
        : 0


 };


 }


}
