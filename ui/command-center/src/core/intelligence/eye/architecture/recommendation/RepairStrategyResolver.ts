/**
 * MCK-EYE-003.5
 *
 * Repair Strategy Resolver
 */


import type { ArtifactIntegrityIssue } from "../scanner/ArtifactIntegrityIssue";


import type { RepairActionType } from "./RepairRecommendation";



export class RepairStrategyResolver {



 resolve(
  issue:ArtifactIntegrityIssue
 )
 :
 RepairActionType
 {


 switch(issue.type){



  case "EMPTY_FILE":

    return "RESTORE_FILE";



  case "MISSING_IMPLEMENTATION":

    return "CREATE_IMPLEMENTATION";



  case "PLACEHOLDER":

    return "REMOVE_PLACEHOLDER";



  case "NO_EXPORT":

    return "ADD_EXPORT";



  default:

    return "REVIEW_ARCHITECTURE";


 }


 }



}