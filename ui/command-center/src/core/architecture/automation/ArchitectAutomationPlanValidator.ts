/**
 * MCK-ARCHITECT-AUTO-002-C
 *
 * Automation Plan Validation Gate
 */


import type {

  ArchitectAutomationPlanContract,

} from "./ArchitectAutomationPlanContract";


import {

  createValidationResult,

} from "./ArchitectAutomationValidationContract";


import type {

  AutomationValidationResult,

} from "./ArchitectAutomationValidationContract";




export class ArchitectAutomationPlanValidator {



  validate(

    plan:
      ArchitectAutomationPlanContract,

  ):
    AutomationValidationResult {



    const reasons:
      string[] = [];



    if(!plan.id)
    {

      reasons.push(
        "Missing automation plan identity",
      );

    }



    if(plan.steps.length === 0)
    {

      reasons.push(
        "Automation plan has no execution steps",
      );

    }



    if(plan.status !== "PROPOSED")
    {

      reasons.push(
        "Automation plan is not in proposal state",
      );

    }




    if(reasons.length > 0)
    {

      return createValidationResult(

        "BLOCK",

        reasons,

      );

    }




    return createValidationResult(

      "PASS",

      [

        "Plan identity verified",

        "Execution steps verified",

        "Human approval boundary preserved",

      ],

    );

  }


}