/**
 * MCK-EYE-003.7.3
 *
 * Mutation Validation Gate
 */


import type { MutationValidationResult } from "./MutationValidationResult";


import {
 TypeSafetyValidator
}
from "./TypeSafetyValidator";


import {
 ArchitectureContractValidator
}
from "./ArchitectureContractValidator";



export class MutationValidationGate {



 private typeValidator =
 new TypeSafetyValidator();



 private contractValidator =
 new ArchitectureContractValidator();





 validate(
  source:string
 )
 :
 MutationValidationResult
 {



 const typeResult =

 this.typeValidator.validate(
  source
 );



 const contractResult =

 this.contractValidator.validate(
  source
 );



 return {



  passed:

  typeResult.passed
  &&
  contractResult.passed,



  typeSafe:

  typeResult.passed,



  architectureSafe:

  contractResult.passed,



  errors:

  [
   ...typeResult.errors,
   ...contractResult.errors
  ],



  checkedAt:

  new Date().toISOString()


 };



 }



}