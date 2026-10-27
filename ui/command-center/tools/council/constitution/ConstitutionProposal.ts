/**
 * MysticOS Constitution Proposal Model
 *
 * MXA-AUTO-002.B.7
 */

export interface ConstitutionProposal {


    id:string;


    source:
        "COUNCIL_SELF_REVIEW";


    title:string;


    reason:string;


    improvement:string;


    status:
        "PENDING_FOUNDER_APPROVAL"
        |
        "APPROVED"
        |
        "REJECTED";


    createdAt:string;


}
