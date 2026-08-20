/**
 * MCK-BRAIN-ARCH-001.1.1
 *
 * Eye -> Brain Observation Adapter
 */


import type { ArchitectureObservation } from "../observation/ArchitectureObservation";



export interface EyeArchitectureSignal {


 file:string;


 health:number;


 signal:string;


 timestamp:string;


}



export class ArchitectureObservationAdapter {



 adapt(

  signal:EyeArchitectureSignal

 ):
 ArchitectureObservation
 {


  return {


   id:

   `eye-${Date.now()}`,



   sourceFile:

   signal.file,



   signal:

   signal.signal,



   health:

   signal.health,



   observedAt:

   signal.timestamp


  };


 }



}