/**
 * MCK-ARCHITECT-AUTO-003-B
 *
 * Validation history memory
 */


import type {

 RepairValidationResult,

} from "./RepairValidationContract";




export class RepairValidationMemory {



 private records:
   RepairValidationResult[] = [];




 store(

  result:
    RepairValidationResult,

 ){

  this.records.push(result);

  return result;

 }




 getAll(){

  return [
    ...this.records,
  ];

 }


}