/**
 * MCK-BRAIN-EVIDENCE-003-B
 *
 * Evidence Decision Intelligence
 */


import type {

 EvidenceDecision,

 EvidenceDecisionLevel,

} from "./EvidenceDecisionContract";




export class EvidenceDecisionIntelligence {



 evaluate(

  evidenceId:
   string,


  valid:
   boolean,


  confidence:
   number,

 ):

 EvidenceDecision {



  let decision:
    EvidenceDecisionLevel;



  if(valid && confidence >= 0.8)
  {

    decision =
      "ACCEPT";

  }
  else if(confidence >= 0.5)
  {

    decision =
      "REVIEW";

  }
  else
  {

    decision =
      "REJECT";

  }



  return {


   id:
    crypto.randomUUID(),


   evidenceId,


   decision,


   confidence,


   reason:
    this.createReason(decision),


   createdAt:
    new Date().toISOString(),


  };


 }



 private createReason(

  decision:
   EvidenceDecisionLevel,

 ):
 string {


  switch(decision)
  {


   case "ACCEPT":

    return
     "Evidence satisfies validation requirements";



   case "REVIEW":

    return
     "Evidence requires architect review";



   default:

    return
     "Evidence confidence insufficient";


  }


 }


}