/**
 * MCK-EYE-003.5
 *
 * Repair Recommendation Contract
 */


import type { ArtifactIntegrityIssue } from "../scanner/ArtifactIntegrityIssue";



export type RepairActionType =

 | "CREATE_IMPLEMENTATION"

 | "RESTORE_FILE"

 | "REMOVE_PLACEHOLDER"

 | "ADD_EXPORT"

 | "REVIEW_ARCHITECTURE";




export interface RepairRecommendation {


 id:string;


 sourceIssue:
 ArtifactIntegrityIssue;



 targetFile:string;



 action:{

  type:RepairActionType;


  description:string;


 };



 confidence:number;



 requiresApproval:boolean;



 createdAt:string;


}