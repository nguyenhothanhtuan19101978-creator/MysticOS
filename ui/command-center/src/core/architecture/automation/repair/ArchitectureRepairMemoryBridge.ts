/**
 * MCK-ARCHITECT-AUTO-003-A
 *
 * Connect repair suggestions
 * back into Architect Memory.
 */


import type {

 ArchitectureRepairRecommendation,

} from "./ArchitectureRepairContract";




export class ArchitectureRepairMemoryBridge {



 private history:
   ArchitectureRepairRecommendation[] = [];




 record(

  repair:
   ArchitectureRepairRecommendation,

 ){

  this.history.push(repair);

  return repair;

 }




 getHistory(){

  return [
    ...this.history,
  ];

 }



}