/**
 * MCK-EYE-EVIDENCE-002-C
 *
 * Mystic Eye Runtime Trace Evidence Contract
 *
 * Responsibility:
 * - Capture runtime proof
 * - Normalize console/error timeline
 */


export const
MYSTIC_EYE_RUNTIME_TRACE_VERSION =
"1.0" as const;



export type MysticEyeRuntimeTraceLevel =
  | "INFO"
  | "WARN"
  | "ERROR";



export interface MysticEyeRuntimeTraceEntry {


 id:
  string;


 timestamp:
  string;


 level:
  MysticEyeRuntimeTraceLevel;


 message:
  string;


 source?:
  string;


 stack?:
  string;

}



export interface MysticEyeRuntimeTraceEvidence {


 id:
  string;


 createdAt:
  string;


 entries:
  MysticEyeRuntimeTraceEntry[];


 hasError:
  boolean;


}



export function createRuntimeTraceEvidence(

 id:
  string,

):

MysticEyeRuntimeTraceEvidence {


 return {


  id,


  createdAt:
   new Date().toISOString(),


  entries: [],


  hasError:false,


 };


}