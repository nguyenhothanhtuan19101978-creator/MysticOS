/**
 * MCK-EYE-003.7
 *
 * Controlled Repair Transaction
 */


import fs from "fs";


import type { RepairExecutionContext } from "./RepairExecutionContext";



export class RepairTransaction {



 create(
  repairId:string,
  file:string
 )
 :
 RepairExecutionContext
 {



 let backup:string|null=null;



 if(
  fs.existsSync(file)
 ){

  backup =
  fs.readFileSync(
   file,
   "utf8"
  );

 }



 return {


  repairId,


  targetFile:file,


  backupContent:backup,


  startedAt:
  new Date().toISOString(),


  executedBy:
  "MCK-EYE-AUTONOMOUS-EXECUTOR"


 };


 }



}