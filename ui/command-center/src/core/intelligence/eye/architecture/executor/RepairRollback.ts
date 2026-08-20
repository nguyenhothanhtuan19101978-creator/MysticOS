/**
 * MCK-EYE-003.7
 *
 * Repair Rollback
 */


import fs from "fs";


import type { RepairExecutionContext } from "./RepairExecutionContext";



export class RepairRollback {



 rollback(
  context:RepairExecutionContext
 )
 {


  if(
   context.backupContent===null
  ){

   return false;

  }



  fs.writeFileSync(

   context.targetFile,

   context.backupContent,

   "utf8"

  );



  return true;


 }



}