/**
 * MCK-EYE-003.7.3
 *
 * Architecture Contract Validator
 */


export class ArchitectureContractValidator {



 validate(
  source:string
 )
 {


 const errors:string[]=[];



 if(
  !source.includes(
   "export"
  )
 ){

  errors.push(
   "Missing public export contract"
  );

 }



 return {


  passed:

  errors.length===0,


  errors


 };


 }



}