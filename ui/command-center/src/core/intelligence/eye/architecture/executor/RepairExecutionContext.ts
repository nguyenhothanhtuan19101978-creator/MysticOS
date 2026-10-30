/**
 * MCK-EYE-003.7
 *
 * Repair Execution Context
 */


export interface RepairExecutionContext {


 repairId:string;


 targetFile:string;



 backupContent:string | null;



 startedAt:string;



 executedBy:string;



}