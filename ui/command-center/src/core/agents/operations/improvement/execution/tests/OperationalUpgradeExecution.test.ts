import {
    OperationalUpgradeExecutionEngine
} from "../OperationalUpgradeExecutionEngine";

export function OperationalUpgradeExecutionTest(){

    const engine =
        new OperationalUpgradeExecutionEngine();

    const authorized =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-cross-worksheet-correlation",

            targetCapability:
                "CROSS_WORKSHEET_CORRELATION",

            governanceDecision:
                "ALLOW",

            constitutionImpact:false

        });

    if (
        authorized.executionMode !==
        "AUTHORIZED"
    ) {

        throw new Error(
            "ALLOW without Constitution impact must be AUTHORIZED"
        );

    }

    if (
        authorized.requiresFounderApproval !==
        false
    ) {

        throw new Error(
            "Non-Constitution upgrade must not require Founder approval"
        );

    }

    const constitutionUpgrade =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "constitution-change",

            targetCapability:
                "CONSTITUTION_EVOLUTION",

            governanceDecision:
                "ALLOW",

            constitutionImpact:true

        });

    if (
        constitutionUpgrade.executionMode !==
        "REVIEW_REQUIRED"
    ) {

        throw new Error(
            "Constitution impact must require REVIEW"
        );

    }

    if (
        constitutionUpgrade.requiresFounderApproval !==
        true
    ) {

        throw new Error(
            "Constitution impact must require Founder approval"
        );

    }

    const review =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "review-upgrade",

            targetCapability:
                "ANOMALY_DETECTION",

            governanceDecision:
                "REVIEW",

            constitutionImpact:false

        });

    if (
        review.executionMode !==
        "REVIEW_REQUIRED"
    ) {

        throw new Error(
            "REVIEW decision must remain REVIEW_REQUIRED"
        );

    }

    const blocked =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "blocked-upgrade",

            targetCapability:
                "UNSAFE_CAPABILITY",

            governanceDecision:
                "BLOCK",

            constitutionImpact:false

        });

    if (
        blocked.executionMode !==
        "BLOCKED"
    ) {

        throw new Error(
            "BLOCK decision must remain BLOCKED"
        );

    }

    const invalid =
        engine.createPlan({

            agentId:"",

            recommendationId:"",

            targetCapability:"",

            governanceDecision:
                "ALLOW",

            constitutionImpact:false

        });

    if (
        invalid.executionMode !==
        "BLOCKED"
    ) {

        throw new Error(
            "Invalid execution identity must BLOCK"
        );

    }

    return
        "Operational Upgrade Execution Boundary PASS";

}
