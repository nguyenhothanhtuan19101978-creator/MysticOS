/**
 * MCK-EYE-EVIDENCE-002-A
 *
 * Mystic Eye Reality Evidence Contract
 *
 * Responsibility:
 * - Normalize proof from Eye observation layers
 * - Prepare evidence package for Mystic Brain
 */
import type {
 MysticEyeScreenshotEvidence,
} from "../screenshot";


import type {

 MysticEyeRuntimeTraceEvidence,

} from "../runtime";
export const MYSTIC_EYE_REALITY_EVIDENCE_VERSION =
  "1.0" as const;



export interface MysticEyeCodeEvidence {


  file:
    string | null;


  contentObserved:
    boolean;


  astObserved:
    boolean;


}



export interface MysticEyeRuntimeEvidence {


  runtimeObserved:
    boolean;


  error:
    string | null;


  stack:
    string | null;


}



export interface MysticEyeVisualEvidence {


  screenshotCaptured:
    boolean;


  screenshotReference:
    string | null;


}



export interface MysticEyeConsoleEvidence {


  consoleCaptured:
    boolean;


  messages:
    string[];

}



export interface MysticEyeRealityEvidenceRecord {


  id:
    string;


  createdAt:
    string;


  code:
    MysticEyeCodeEvidence;


  runtime:
    MysticEyeRuntimeEvidence;

   runtimeTrace?:
   MysticEyeRuntimeTraceEvidence;
  visual:
    MysticEyeVisualEvidence;


  console:
    MysticEyeConsoleEvidence;
   screenshot?:
   MysticEyeScreenshotEvidence;

}




export function createMysticEyeRealityEvidence(

 id:
  string,

):

MysticEyeRealityEvidenceRecord {


 return {


  id,


  createdAt:
    new Date().toISOString(),


  code:
  {

    file:null,

    contentObserved:false,

    astObserved:false,

  },


  runtime:
  {

    runtimeObserved:false,

    error:null,

    stack:null,

  },


  visual:
  {

    screenshotCaptured:false,

    screenshotReference:null,

  },


  console:
  {

    consoleCaptured:false,

    messages:[],

  },


 };


}