/**
 * MysticOS Constitution Impact Model
 *
 * MXA-AUTO-002.B.8
 */


export interface ConstitutionImpact {


    proposalId:string;


    impactLevel:
        "LOW"
        |
        "MEDIUM"
        |
        "HIGH";


    affectedAreas:string[];


    risks:string[];


    requiresFounderReview:boolean;


}
