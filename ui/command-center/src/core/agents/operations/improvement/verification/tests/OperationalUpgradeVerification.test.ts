import {
    OperationalUpgradeVerificationEngine
} from "../OperationalUpgradeVerificationEngine";

export function OperationalUpgradeVerificationTest(){

    const engine =
        new OperationalUpgradeVerificationEngine();

    const improved =
        engine.verify({

            planId:
                "upgrade-plan-001",

            baselineScore:
                100,

            observedScore:
                120,

            evidenceAvailable:true,

            confidence:
                95

        });

    if (
        improved.status !==
        "IMPROVED"
    ) {

        throw new Error(
            "Expected IMPROVED verification"
        );

    }

    if (
        improved.improvementDelta !==
        20
    ) {

        throw new Error(
            "Improvement delta calculation failed"
        );

    }

    const unchanged =
        engine.verify({

            planId:
                "upgrade-plan-002",

            baselineScore:
                100,

            observedScore:
                100,

            evidenceAvailable:true,

            confidence:
                95

        });

    if (
        unchanged.status !==
        "UNCHANGED"
    ) {

        throw new Error(
            "Expected UNCHANGED verification"
        );

    }

    const regressed =
        engine.verify({

            planId:
                "upgrade-plan-003",

            baselineScore:
                100,

            observedScore:
                80,

            evidenceAvailable:true,

            confidence:
                95

        });

    if (
        regressed.status !==
        "REGRESSED"
    ) {

        throw new Error(
            "Expected REGRESSED verification"
        );

    }

    if (
        regressed.improvementDelta !==
        -20
    ) {

        throw new Error(
            "Regression delta calculation failed"
        );

    }

    const noEvidence =
        engine.verify({

            planId:
                "upgrade-plan-004",

            baselineScore:
                100,

            observedScore:
                130,

            evidenceAvailable:false,

            confidence:
                99

        });

    if (
        noEvidence.status !==
        "INCONCLUSIVE"
    ) {

        throw new Error(
            "Missing evidence must produce INCONCLUSIVE"
        );

    }

    const lowConfidence =
        engine.verify({

            planId:
                "upgrade-plan-005",

            baselineScore:
                100,

            observedScore:
                130,

            evidenceAvailable:true,

            confidence:
                50

        });

    if (
        lowConfidence.status !==
        "INCONCLUSIVE"
    ) {

        throw new Error(
            "Low confidence must produce INCONCLUSIVE"
        );

    }

    return
        "Operational Upgrade Verification PASS";

}
