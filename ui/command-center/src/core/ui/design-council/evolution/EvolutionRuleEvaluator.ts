export class EvolutionRuleEvaluator {


 evaluate(
  proposal:any
 ){


 if(
  proposal.confidence >= 0.7
 ){

  return {

   allowed:true,

   status:
   "READY_FOR_ARCHITECT_REVIEW"

  };

 }


 return {

  allowed:false,

  status:
  "REJECTED"

 };


 }


}
