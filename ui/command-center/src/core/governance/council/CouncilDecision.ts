/**
 * Supreme Council Decision
 */


export interface CouncilDecision {


    id:string;


    subject:string;


    recommendation:string;


    confidence:number;


    requiresFounderApproval:boolean;


    timestamp:number;


}