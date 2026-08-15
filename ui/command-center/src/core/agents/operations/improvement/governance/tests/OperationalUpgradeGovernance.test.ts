import {
    OperationalUpgradeGovernanceEngine
} from "../OperationalUpgradeGovernanceEngine";

export function OperationalUpgradeGovernanceTest(){

    const engine =
        new OperationalUpgradeGovernanceEngine();

    const allowed =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-cross-worksheet-correlation",

            evidenceAvailable:true,

            expectedBenefit:88,

            expectedRisk:22,

            confidence:91

        });

    if (
        allowed.decision !==
        "ALLOW"
    ) {

        throw new Error(
            "Expected ALLOW governance decision"
        );

    }

    if (
        allowed.governanceRequired !==
        true
    ) {

        throw new Error(
            "Governance boundary flag must remain enabled"
        );

    }

    const noEvidence =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-test",

            evidenceAvailable:false,

            expectedBenefit:95,

            expectedRisk:5,

            confidence:99

        });

    if (
        noEvidence.decision !==
        "BLOCK"
    ) {

        throw new Error(
            "Missing evidence must BLOCK"
        );

    }

    const lowConfidence =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-low-confidence",

            evidenceAvailable:true,

            expectedBenefit:90,

            expectedRisk:10,

            confidence:60

        });

    if (
        lowConfidence.decision !==
        "REVIEW"
    ) {

        throw new Error(
            "Low confidence must require REVIEW"
        );

    }

    const highRisk =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-high-risk",

            evidenceAvailable:true,

            expectedBenefit:95,

            expectedRisk:70,

            confidence:95

        });

    if (
        highRisk.decision !==
        "REVIEW"
    ) {

        throw new Error(
            "High risk must require REVIEW"
        );

    }

    const lowBenefit =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-low-benefit",

            evidenceAvailable:true,

            expectedBenefit:40,

            expectedRisk:10,

            confidence:95

        });

    if (
        lowBenefit.decision !==
        "REVIEW"
    ) {

        throw new Error(
            "Low benefit must require REVIEW"
        );

    }

    const invalidIdentity =
        engine.evaluate({

            agentId:"",

            recommendationId:"",

            evidenceAvailable:true,

            expectedBenefit:100,

            expectedRisk:0,

            confidence:100

        });

    if (
        invalidIdentity.decision !==
        "BLOCK"
    ) {

        throw new Error(
            "Invalid governance identity must BLOCK"
        );

    }

    return
        "Operational Upgrade Governance PASS";

}
