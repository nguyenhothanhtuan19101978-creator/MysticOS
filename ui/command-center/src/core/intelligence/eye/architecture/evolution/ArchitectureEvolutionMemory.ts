/**
 * MCK-EYE-003.8
 *
 * Architecture Evolution Memory
 */


import type { EvolutionObservation } from "./EvolutionObservation";



export class ArchitectureEvolutionMemory {



 private history:
 EvolutionObservation[]=[]
 ;



 remember(
  observation:EvolutionObservation
 )
 {


  this.history.push(
   observation
  );


 }



 getHistory()
 {


  return this.history;


 }



}