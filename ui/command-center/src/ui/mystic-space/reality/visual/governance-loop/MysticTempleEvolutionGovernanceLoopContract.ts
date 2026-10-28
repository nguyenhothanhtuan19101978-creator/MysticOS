export type EvolutionGovernanceDecision =
    | "CONTINUE"
    | "ADJUST"
    | "HALT";


export interface EvolutionGovernanceLoopInput {


    realityId:
    string;


    evolutionImpact:
    number;


    stabilityIndex:
    number;


    learningSignal:
    number;


}



export interface EvolutionGovernanceLoopResult {


    realityId:
    string;


    decision:
    EvolutionGovernanceDecision;


    nextCycleEnabled:
    boolean;


    confidence:
    number;


    reasoning:
    string;


    timestamp:
    number;

}