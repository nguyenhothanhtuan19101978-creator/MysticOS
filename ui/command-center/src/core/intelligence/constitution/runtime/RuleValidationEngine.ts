import type {
 EvolutionBoundaryContract
} from "../contracts/EvolutionBoundaryContract";


export class RuleValidationEngine {


 validate(
  evidenceAvailable:boolean
 ):EvolutionBoundaryContract {


  if(!evidenceAvailable){

   return {
    allowed:false,
    reason:
     "Evidence checkpoint required",
    evidenceRequired:true
   };

  }


  return {
   allowed:true,
   reason:"Constitution passed",
   evidenceRequired:false
  };

 }

}
