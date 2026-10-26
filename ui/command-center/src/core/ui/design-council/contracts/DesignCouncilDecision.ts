export interface DesignCouncilDecision {

 issue:string;

 reviews:unknown[];

 decision:
 | "WAIT"
 | "APPROVE"
 | "REVISE";

}
