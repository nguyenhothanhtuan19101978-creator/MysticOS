/**
 * MCK-EYE-EVIDENCE-002-C
 *
 * Console + Runtime Trace Evidence Adapter
 */


import {

 createRuntimeTraceEvidence,

} from "./MysticEyeRuntimeTraceEvidenceContract";


import type {

 MysticEyeRuntimeTraceEvidence,

 MysticEyeRuntimeTraceLevel,

} from "./MysticEyeRuntimeTraceEvidenceContract";




export class MysticEyeRuntimeTraceAdapter {



 create(

  id:
   string,

 ):

 MysticEyeRuntimeTraceEvidence {


  return createRuntimeTraceEvidence(
    id,
  );

 }



 record(

  evidence:
   MysticEyeRuntimeTraceEvidence,


  level:
   MysticEyeRuntimeTraceLevel,


  message:
   string,


  source?:
   string,


  stack?:
   string,

 ):

 MysticEyeRuntimeTraceEvidence {


  evidence.entries.push(

   {

    id:
     crypto.randomUUID(),


    timestamp:
     new Date().toISOString(),


    level,


    message,


    source,


    stack,


   }

  );



  if(level === "ERROR")
  {

    evidence.hasError =
      true;

  }



  return evidence;


 }



 recordConsole(

  evidence:
   MysticEyeRuntimeTraceEvidence,


  message:
   string,

 ) {


  return this.record(

   evidence,

   "INFO",

   message,

   "console",

  );


 }


}