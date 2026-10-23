/**
 * MCK-BRAIN-ARCH-001
 *
 * Architecture Intelligence Memory
 */


import type { ArchitectureObservation } from "../observation/ArchitectureObservation";



export class ArchitectureMemory {



 private records:
 ArchitectureObservation[]=[];




 remember(
  observation:ArchitectureObservation
 )
 {


  this.records.push(
   observation
  );


 }



 recall()
 {

  return this.records;

 }



 findFileHistory(
  file:string
 )
 {


  return this.records.filter(

   item =>
   item.sourceFile===file

  );


 }



}