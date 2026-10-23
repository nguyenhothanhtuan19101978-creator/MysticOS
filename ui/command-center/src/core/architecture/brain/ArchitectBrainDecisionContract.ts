/**
 * MCK-ARCHITECT-AUTO-002-A
 *
 * Architect Brain Decision Contract
 *
 * Bridge:
 * Architect Recommendation
 *        ->
 * Mystic Brain Decision
 */


export type ArchitectDecisionPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";



export type ArchitectDecisionAction =
  | "OBSERVE"
  | "PLAN"
  | "AUTOMATE"
  | "REVIEW";



export interface ArchitectBrainDecisionContract {


  recommendationId:
    string;


  priority:
    ArchitectDecisionPriority;


  action:
    ArchitectDecisionAction;


  reason:
    string;


  createdAt:
    string;

}



export function createArchitectBrainDecision(

  recommendationId:
    string,

  priority:
    ArchitectDecisionPriority,

  action:
    ArchitectDecisionAction,

  reason:
    string,

):

ArchitectBrainDecisionContract {


  return {


    recommendationId,


    priority,


    action,


    reason,


    createdAt:
      new Date().toISOString(),

  };

}