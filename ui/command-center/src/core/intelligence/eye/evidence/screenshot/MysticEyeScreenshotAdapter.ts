/**
 * MCK-EYE-EVIDENCE-002-B
 *
 * Screenshot Runtime Evidence Adapter
 */


import {


 createScreenshotEvidence,


} from "./MysticEyeScreenshotEvidenceContract";


import type {


 MysticEyeScreenshotEvidence,


} from "./MysticEyeScreenshotEvidenceContract";





export class MysticEyeScreenshotAdapter {



 capture(

  reference:
    string,

 ):

 MysticEyeScreenshotEvidence {


  return createScreenshotEvidence(

   crypto.randomUUID(),

   reference,

   "BROWSER_RUNTIME",

  );


 }



 attachViewport(

  evidence:
    MysticEyeScreenshotEvidence,


  width:
    number,


  height:
    number,

 ):


 MysticEyeScreenshotEvidence {



  evidence.viewport = {


   width,


   height,


  };



  return evidence;


 }


}