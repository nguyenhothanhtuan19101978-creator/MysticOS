/**
 * MCK-BRAIN-ARCH-001.2
 *
 * Architecture Pattern Recognition Engine
 */


import {
 HealthDecayPatternDetector
}
from "./HealthDecayPatternDetector";


import {
 RepairFrequencyPatternDetector
}
from "./RepairFrequencyPatternDetector";


import type { PatternDetectionResult } from "./PatternDetectionResult";



export class ArchitecturePatternEngine {



private healthDetector =

new HealthDecayPatternDetector();



private repairDetector =

new RepairFrequencyPatternDetector();





analyze(

 healthHistory:number[],

 repairCount:number

):

PatternDetectionResult
{


 const patterns = [];




 const healthPattern =

 this.healthDetector.detect(

  healthHistory

 );



 if(healthPattern){

  patterns.push(
   healthPattern
  );

 }



 const repairPattern =

 this.repairDetector.detect(

  repairCount

 );



 if(repairPattern){

  patterns.push(
   repairPattern
  );

 }





 return {


  detected:

  patterns.length > 0,



  patterns,



  analyzedAt:

  new Date()
  .toISOString()


 };



}


}