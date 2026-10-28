export type MysticRealityEvolutionState =
    | "STABLE"
    | "IMPROVING"
    | "EVOLVING";


export interface MysticTempleRealityReflectionInput {


    realityId:
    string;


    evidenceCount:
    number;


    successfulActions:
    number;


    rejectedActions:
    number;


}



export interface MysticTempleRealityEvolutionProposal {


    realityId:
    string;


    state:
    MysticRealityEvolutionState;


    improvementScore:
    number;


    proposal:
    string;


    confidence:
    number;


    timestamp:
    number;

}