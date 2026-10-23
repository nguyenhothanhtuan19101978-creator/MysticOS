/**
 * MCK-ARCHITECT-AUTO-003-B
 *
 * Autonomous Repair Validation Contract
 */


export type RepairValidationStatus =

  | "APPROVED"

  | "REJECTED"

  | "REVIEW";




export interface RepairValidationResult {


  repairId:
    string;


  status:
    RepairValidationStatus;


  confidence:
    number;


  checks:
    string[];


  reason:
    string;


  createdAt:
    string;


}