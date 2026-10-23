/**
 * MCK-BRAIN-EVIDENCE-003-B
 *
 * Automation Recommendation
 */


export interface AutomationRecommendation {


 shouldAutomate:
   boolean;


 target:
   string;


 reason:
   string;


}



export function createAutomationRecommendation(

 repeatedCount:
  number,


 target:
  string,

):

AutomationRecommendation {


 return {


  shouldAutomate:
    repeatedCount >= 3,


  target,


  reason:

   repeatedCount >= 3

    ?

   "Repeated evidence pattern detected"

    :

   "Insufficient repetition data",


 };


}