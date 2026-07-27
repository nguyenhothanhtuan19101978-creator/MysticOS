/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Proposal
 *
 * Represents proposed architecture evolution.
 *
 * MCK-019.C.6.6.8
 */



import type {
    OptimizationDecision
} from "./OptimizationDecision";





export interface EvolutionProposal {


    decision:
        OptimizationDecision;



    reason:string;



    confidence:number;



    approved:boolean;



    createdAt:string;


}