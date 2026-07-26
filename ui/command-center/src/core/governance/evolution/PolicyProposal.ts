/**
 * Governance Policy Proposal
 *
 * MCK-003.GOV.SEC.6.8
 */


export type ProposalType =


    | "ADD_RULE"

    | "UPDATE_POLICY"

    | "IMPROVE_SECURITY"

    | "OPTIMIZE_WORKFLOW";





export interface PolicyProposal {


    id:string;


    type:ProposalType;


    description:string;


    confidence:number;


    requiresFounderApproval:boolean;


    timestamp:number;


}