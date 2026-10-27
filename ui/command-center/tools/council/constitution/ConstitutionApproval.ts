/**
 * MysticOS Constitution Approval Model
 *
 * MXA-AUTO-002.B.9
 */


export interface ConstitutionApproval {


    proposalId:string;


    impactReviewed:boolean;


    decision:
        "PENDING"
        |
        "APPROVED"
        |
        "REJECTED";


    authority:
        "FOUNDER_ONLY";


    timestamp:string;


}
