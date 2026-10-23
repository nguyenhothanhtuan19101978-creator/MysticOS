/**
 * MCK-ARCHITECT-AUTO-002-B
 *
 * Architect Automation Plan Contract
 *
 * Purpose:
 * Convert Brain Decision into executable proposal.
 */


export type AutomationPlanStatus =
  | "PROPOSED"
  | "APPROVED"
  | "EXECUTED"
  | "REJECTED";



export interface ArchitectAutomationStep {


  order:
    number;


  description:
    string;


}



export interface ArchitectAutomationPlanContract {


  id:
    string;


  recommendationId:
    string;


  action:
    string;


  objective:
    string;


  steps:
    ArchitectAutomationStep[];


  status:
    AutomationPlanStatus;


  createdAt:
    string;

}




export function createAutomationPlan(

  recommendationId:
    string,

  objective:
    string,

  steps:
    ArchitectAutomationStep[],

):

ArchitectAutomationPlanContract {


  return {


    id:
      `AUTO-PLAN-${Date.now()}`,


    recommendationId,


    action:
      "AUTOMATE",


    objective,


    steps,


    status:
      "PROPOSED",


    createdAt:
      new Date().toISOString(),

  };

}