export interface EvolutionProposal {

 id:string;

 target:string;

 observation:string;

 improvement:string;

 confidence:number;

 status:
 | "PROPOSED"
 | "APPROVED"
 | "APPLIED";

}
