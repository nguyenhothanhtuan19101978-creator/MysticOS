/**
 * MCK-EYE-EVIDENCE-002-B
 *
 * Mystic Eye Screenshot Evidence Contract
 *
 * Responsibility:
 * - Normalize runtime screenshots
 * - Attach visual proof to evidence pipeline
 */


export const
MYSTIC_EYE_SCREENSHOT_EVIDENCE_VERSION =
"1.0" as const;



export interface MysticEyeScreenshotEvidence {


 id:
   string;


 capturedAt:
   string;


 source:
   "BROWSER_RUNTIME"
   | "MANUAL_CAPTURE"
   | "TEST_CAPTURE";


 reference:
   string;


 viewport?: {


  width:
    number;


  height:
    number;


 };


}



export function createScreenshotEvidence(

 id:
  string,

 reference:
  string,

 source:
  MysticEyeScreenshotEvidence["source"],

):

MysticEyeScreenshotEvidence {


 return {


  id,


  capturedAt:
    new Date().toISOString(),


  source,


  reference,


 };


}