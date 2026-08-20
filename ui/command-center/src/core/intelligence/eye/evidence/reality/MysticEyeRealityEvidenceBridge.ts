/**
 * MCK-EYE-EVIDENCE-002-A / 002-C
 *
 * Mystic Eye Reality Evidence Bridge
 *
 * Connect:
 * - Code Evidence
 * - Screenshot Evidence
 * - Runtime Trace Evidence
 */


import type {

  MysticEyeScreenshotEvidence,

} from "../screenshot";


import type {

  MysticEyeRuntimeTraceEvidence,

} from "../runtime";


import {

  createMysticEyeRealityEvidence,

} from "./MysticEyeRealityEvidenceContract";


import type {

  MysticEyeRealityEvidenceRecord,

} from "./MysticEyeRealityEvidenceContract";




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




  attachRuntimeTrace(

    evidence:
      MysticEyeRealityEvidenceRecord,


    trace:
      MysticEyeRuntimeTraceEvidence,

  ):
    MysticEyeRealityEvidenceRecord {


    evidence.runtimeTrace =
      trace;


    return evidence;


  }


}