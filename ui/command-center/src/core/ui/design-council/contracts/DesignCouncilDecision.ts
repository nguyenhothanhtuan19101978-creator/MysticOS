export interface DesignCouncilDecision {

 issue:string;

 reviews:any[];

 decision:
 | "WAIT"
 | "APPROVE"
 | "REVISE";

}
