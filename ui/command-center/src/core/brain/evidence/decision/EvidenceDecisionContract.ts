/**
 * MCK-BRAIN-EVIDENCE-003-B
 *
 * Evidence Decision Intelligence Contract
 */


export type EvidenceDecisionLevel =
  | "ACCEPT"
  | "REVIEW"
  | "REJECT";



export interface EvidenceDecision {


 id:
   string;


 evidenceId:
   string;


 decision:
   EvidenceDecisionLevel;


 confidence:
   number;


 reason:
   string;


 createdAt:
   string;

}