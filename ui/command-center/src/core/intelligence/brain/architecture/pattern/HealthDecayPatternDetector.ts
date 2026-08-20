/**
 * MCK-BRAIN-ARCH-001.2
 *
 * Health Decay Pattern Detector
 */


import type { ArchitecturePattern } from "./ArchitecturePattern";



export class HealthDecayPatternDetector {



detect(

 history:number[]

):

ArchitecturePattern | null
{


 if(history.length < 3){

  return null;

 }



 const first =
 history[0];


 const last =
 history[
  history.length - 1
 ];



 const drop =
 first-last;



 if(drop < 20){

  return null;

 }



 return {


  id:

  `health-decay-${Date.now()}`,



  type:

  "HEALTH_DECAY",



  description:

  `Architecture health decreased ${drop} points`,



  confidence:

  Math.min(
   0.95,
   drop / 100
  ),



  detectedAt:

  new Date()
  .toISOString()


 };



}


}