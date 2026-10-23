export interface AutonomousDesignProposal {

 id:string;

 targetSurface:string;

 problem:string;

 recommendation:string;

 priority:
  | "LOW"
  | "MEDIUM"
  | "HIGH";

 confidence:number;

 status:
  | "PROPOSED"
  | "REVIEW_REQUIRED"
  | "APPROVED";

}
