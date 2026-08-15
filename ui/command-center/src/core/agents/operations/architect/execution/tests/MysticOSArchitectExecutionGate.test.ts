import {
    MysticOSArchitectExecutionGate
} from "../MysticOSArchitectExecutionGate";

export function MysticOSArchitectExecutionGateTest(){

    const gate =
        new MysticOSArchitectExecutionGate();

    const plan = {

        planId:
            "plan-execution-001",

        cycleId:
            "cycle-execution-001",

        goal:
            "Execute governed operational upgrade.",

        evidence:[
            "evidence-001"
        ],

        steps:[

            {
                stepId:
                    "govern",

                order:1,

                capability:
                    "UPGRADE_GOVERNANCE" as const,

                objective:
                    "Govern upgrade.",

                dependsOn:[],

                risk:
                    "HIGH" as const

            },

            {
                stepId:
                    "execute",

                order:2,

                capability:
                    "UPGRADE_EXECUTION_BOUNDARY" as const,

                objective:
                    "Execute upgrade.",

                dependsOn:[
                    "govern"
                ],

                risk:
                    "HIGH" as const

            }

        ],

        expectedOutcome:
            "Verified upgrade.",

        riskLevel:
            "HIGH" as const,

        governanceRequired:true,

        createdAt:
            Date.now()

    };

    const preflight = {

        planId:
            plan.planId,

        decision:
            "REVIEW" as const,

        validation:{

            planId:
                plan.planId,

            valid:true,

            governanceEligible:true,

            findings:[],

            riskScore:70

        },

        reason:
            "High-risk plan requires governance review."

    };

    const blocked =
        gate.evaluate(
            plan,
            preflight,
            "BLOCK"
        );

    if (
        blocked.authorized
    ){

        throw new Error(
            "BLOCK must never authorize execution"
        );

    }

    if (
        blocked.decision !==
        "BLOCK"
    ){

        throw new Error(
            "BLOCK decision is invalid"
        );

    }

    const review =
        gate.evaluate(
            plan,
            preflight,
            "REVIEW"
        );

    if (
        review.authorized
    ){

        throw new Error(
            "REVIEW must never authorize execution"
        );

    }

    if (
        review.decision !==
        "REVIEW"
    ){

        throw new Error(
            "REVIEW decision is invalid"
        );

    }

    const allowedPreflight = {

        ...preflight,

        decision:
            "ALLOW" as const

    };

    const allowed =
        gate.evaluate(
            plan,
            allowedPreflight,
            "ALLOW"
        );

    if (
        !allowed.authorized
    ){

        throw new Error(
            "Explicit ALLOW must authorize execution"
        );

    }

    if (
        allowed.decision !==
        "EXECUTE"
    ){

        throw new Error(
            "ALLOW must produce EXECUTE decision"
        );

    }

    if (
        !allowed.executableSteps.includes(
            "execute"
        )
    ){

        throw new Error(
            "Execution step was not released"
        );

    }

    return
        "MysticOS Architect Governed Execution PASS";

}
