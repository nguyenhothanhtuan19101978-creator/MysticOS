/**
 * MCK-ARCHITECT-AUTO-002-C
 *
 * Automation Plan Validation Contract
 *
 * Responsibility:
 * Validate automation before execution.
 */


export type AutomationValidationStatus =
  | "PASS"
  | "BLOCK"
  | "WARNING";



export interface AutomationValidationResult {


  status:
    AutomationValidationStatus;


  valid:
    boolean;


  reasons:
    string[];


  checkedAt:
    string;

}




export function createValidationResult(

  status:
    AutomationValidationStatus,

  reasons:
    string[],

):

AutomationValidationResult {


  return {


    status,


    valid:
      status === "PASS",


    reasons,


    checkedAt:
      new Date().toISOString(),

  };

}