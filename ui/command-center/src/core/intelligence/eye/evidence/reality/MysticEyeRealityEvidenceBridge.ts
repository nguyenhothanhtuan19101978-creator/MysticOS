/**
 * MCK-EYE-EVIDENCE-002-A
 *
 * Reality Evidence Capture Bridge
 *
 * Connects:
 * - Code observation
 * - Runtime observation
 * - Visual observation
 * - Console observation
 */


import {

 createMysticEyeRealityEvidence,

} from "./MysticEyeRealityEvidenceContract";


import type {

 MysticEyeRealityEvidenceRecord,

} from "./MysticEyeRealityEvidenceContract";

import type {
 MysticEyeScreenshotEvidence,
} from "../screenshot";


export class MysticEyeRealityEvidenceBridge {


 capture(

  id:
   string,

 ):
 MysticEyeRealityEvidenceRecord {


  return createMysticEyeRealityEvidence(
    id,
  );


 }


 attachScreenshotEvidence(

 evidence:
  MysticEyeRealityEvidenceRecord,


 screenshot:
  MysticEyeScreenshotEvidence,

):

MysticEyeRealityEvidenceRecord {


 evidence.screenshot =
   screenshot;


 return evidence;


}
 attachCode(

  evidence:
   MysticEyeRealityEvidenceRecord,

  file:
   string,

 ):
 MysticEyeRealityEvidenceRecord {


  evidence.code.file =
    file;


  evidence.code.contentObserved =
    true;


  return evidence;

 }



 attachRuntime(

  evidence:
   MysticEyeRealityEvidenceRecord,

  error:
   string,

 ):
 MysticEyeRealityEvidenceRecord {


  evidence.runtime.runtimeObserved =
    true;


  evidence.runtime.error =
    error;


  return evidence;

 }



 attachScreenshot(

  evidence:
   MysticEyeRealityEvidenceRecord,

  reference:
   string,

 ):
 MysticEyeRealityEvidenceRecord {


  evidence.visual.screenshotCaptured =
    true;


  evidence.visual.screenshotReference =
    reference;


  return evidence;

 }


}