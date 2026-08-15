import {
    MysticOSArchitectLearningFeedbackEngine
} from "../MysticOSArchitectLearningFeedbackEngine";

export function MysticOSArchitectLearningFeedbackTest(){

    const engine =
        new MysticOSArchitectLearningFeedbackEngine();

    const plan = {

        planId:
            "plan-learning-001",

        cycleId:
            "cycle-learning-001",

        goal:
            "Improve operational capability.",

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
                    "Verify upgrade.",

                dependsOn:[],

                risk:
                    "LOW" as const

            }

        ],

        expectedOutcome:
            "Operational reality matches plan.",

        riskLevel:
            "LOW" as const,

        governanceRequired:false,

        createdAt:
            Date.now()

    };

    const success =
        engine.build(
            plan,
            {

                planId:
                    plan.planId,

                status:
                    "VERIFIED",

                verifiedSteps:[
                    "step-001"
                ],

                failedSteps:[],

                observations:[],

                realityAlignment:100,

                learningEligible:true,

                verifiedAt:
                    Date.now()

            }

        );

    if (
        success.outcome !==
        "SUCCESS"
    ){

        throw new Error(
            "Verified execution must produce SUCCESS learning"
        );

    }

    if (
        !success.memoryEligible
    ){

        throw new Error(
            "Verified execution must be memory eligible"
        );

    }

    if (
        success.reusablePatterns.length ===
        0
    ){

        throw new Error(
            "Successful execution must produce reusable pattern"
        );

    }

    const partial =
        engine.build(
            plan,
            {

                planId:
                    plan.planId,

                status:
                    "PARTIAL",

                verifiedSteps:[],

                failedSteps:[
                    "step-001"
                ],

                observations:[],

                realityAlignment:50,

                learningEligible:true,

                verifiedAt:
                    Date.now()

            }

        );

    if (
        partial.outcome !==
        "PARTIAL"
    ){

        throw new Error(
            "Partial verification must produce PARTIAL learning"
        );

    }

    if (
        partial.improvementSignals.length ===
        0
    ){

        throw new Error(
            "Partial verification must produce improvement signal"
        );

    }

    const failed =
        engine.build(
            plan,
            {

                planId:
                    plan.planId,

                status:
                    "FAILED",

                verifiedSteps:[],

                failedSteps:[
                    "step-001"
                ],

                observations:[],

                realityAlignment:0,

                learningEligible:false,

                verifiedAt:
                    Date.now()

            }

        );

    if (
        failed.outcome !==
        "FAILED"
    ){

        throw new Error(
            "Failed verification must produce FAILED learning"
        );

    }

    if (
        failed.memoryEligible
    ){

        throw new Error(
            "Failed verification must not be memory eligible"
        );

    }

    return
        "MysticOS Architect Learning Feedback PASS";

}
