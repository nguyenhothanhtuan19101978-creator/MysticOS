import {
    MysticOSArchitectPlanValidationEngine
} from "../MysticOSArchitectPlanValidationEngine";

import {
    MysticOSArchitectGovernancePreflight
} from "../MysticOSArchitectGovernancePreflight";

export function MysticOSArchitectPlanValidationTest(){

    const validator =
        new MysticOSArchitectPlanValidationEngine();

    const preflight =
        new MysticOSArchitectGovernancePreflight();

    const validPlan = {

        planId:
            "plan-valid-001",

        cycleId:
            "cycle-valid-001",

        goal:
            "Improve worksheet processing.",

        evidence:[
            "worksheet-evidence-001"
        ],

        steps:[

            {
                stepId:
                    "step-governance",

                order:1,

                capability:
                    "UPGRADE_GOVERNANCE" as const,

                objective:
                    "Evaluate upgrade.",

                dependsOn:[],

                risk:
                    "HIGH" as const

            },

            {
                stepId:
                    "step-execute",

                order:2,

                capability:
                    "UPGRADE_EXECUTION_BOUNDARY" as const,

                objective:
                    "Execute authorized upgrade.",

                dependsOn:[
                    "step-governance"
                ],

                risk:
                    "HIGH" as const

            }

        ],

        expectedOutcome:
            "Verified operational improvement.",

        riskLevel:
            "HIGH" as const,

        governanceRequired:true,

        createdAt:
            Date.now()

    };

    const validation =
        validator.validate(
            validPlan
        );

    if (
        !validation.valid
    ){

        throw new Error(
            "Valid plan must pass validation"
        );

    }

    if (
        !validation.governanceEligible
    ){

        throw new Error(
            "Valid plan must be governance eligible"
        );

    }

    const review =
        preflight.evaluate(
            validPlan
        );

    if (
        review.decision !==
        "REVIEW"
    ){

        throw new Error(
            "High-risk valid plan must enter REVIEW"
        );

    }

    const invalidPlan = {

        ...validPlan,

        planId:
            "plan-invalid-001",

        evidence:[],

        steps:[
            {

                stepId:
                    "step-execute-only",

                order:1,

                capability:
                    "UPGRADE_EXECUTION_BOUNDARY" as const,

                objective:
                    "Unauthorized execution.",

                dependsOn:[],

                risk:
                    "HIGH" as const

            }

        ],

        governanceRequired:false

    };

    const invalidValidation =
        validator.validate(
            invalidPlan
        );

    if (
        invalidValidation.valid
    ){

        throw new Error(
            "Invalid plan must fail validation"
        );

    }

    const blocked =
        preflight.evaluate(
            invalidPlan
        );

    if (
        blocked.decision !==
        "BLOCK"
    ){

        throw new Error(
            "Invalid plan must be BLOCKED"
        );

    }

    return
        "MysticOS Architect Plan Validation PASS";

}
