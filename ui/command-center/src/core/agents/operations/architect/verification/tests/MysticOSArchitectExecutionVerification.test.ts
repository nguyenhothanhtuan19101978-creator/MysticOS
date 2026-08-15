import {
    MysticOSArchitectRealityReconciliationEngine
} from "../MysticOSArchitectRealityReconciliationEngine";

export function MysticOSArchitectExecutionVerificationTest(){

    const engine =
        new MysticOSArchitectRealityReconciliationEngine();

    const plan = {

        planId:
            "plan-verification-001",

        cycleId:
            "cycle-verification-001",

        goal:
            "Verify operational upgrade.",

        evidence:[
            "evidence-001"
        ],

        steps:[

            {
                stepId:
                    "step-001",

                order:1,

                capability:
                    "UPGRADE_VERIFICATION" as const,

                objective:
                    "Verify result.",

                dependsOn:[],

                risk:
                    "LOW" as const

            },

            {
                stepId:
                    "step-002",

                order:2,

                capability:
                    "REALITY_FEEDBACK" as const,

                objective:
                    "Capture reality feedback.",

                dependsOn:[
                    "step-001"
                ],

                risk:
                    "LOW" as const

            }

        ],

        expectedOutcome:
            "Reality matches the intended operational result.",

        riskLevel:
            "LOW" as const,

        governanceRequired:false,

        createdAt:
            Date.now()

    };

    const receipt = {

        receiptId:
            "receipt-001",

        planId:
            plan.planId,

        executedSteps:[
            "step-001",
            "step-002"
        ],

        executionStartedAt:
            Date.now(),

        executionCompletedAt:
            Date.now(),

        successful:true

    };

    const observations = [

        {

            observationId:
                "observation-001",

            stepId:
                "step-001",

            expected:
                "Verification completed.",

            actual:
                "Verification completed.",

            matched:true,

            observedAt:
                Date.now()

        },

        {

            observationId:
                "observation-002",

            stepId:
                "step-002",

            expected:
                "Reality feedback captured.",

            actual:
                "Reality feedback captured.",

            matched:true,

            observedAt:
                Date.now()

        }

    ];

    const verified =
        engine.verify(
            plan,
            receipt,
            observations
        );

    if (
        verified.status !==
        "VERIFIED"
    ){

        throw new Error(
            "Fully matching reality must be VERIFIED"
        );

    }

    if (
        verified.realityAlignment !==
        100
    ){

        throw new Error(
            "Reality alignment must reach 100%"
        );

    }

    if (
        !verified.learningEligible
    ){

        throw new Error(
            "Verified execution must be learning eligible"
        );

    }

    const partial =
        engine.verify(
            plan,
            receipt,
            [
                observations[0]
            ]
        );

    if (
        partial.status !==
        "PARTIAL"
    ){

        throw new Error(
            "Partial reality match must be PARTIAL"
        );

    }

    if (
        partial.realityAlignment !==
        50
    ){

        throw new Error(
            "Partial alignment must be 50%"
        );

    }

    const failed =
        engine.verify(
            plan,
            receipt,
            []
        );

    if (
        failed.status !==
        "FAILED"
    ){

        throw new Error(
            "No matching observations must be FAILED"
        );

    }

    if (
        failed.learningEligible
    ){

        throw new Error(
            "Failed verification must not be learning eligible"
        );

    }

    return
        "MysticOS Architect Execution Verification PASS";

}
