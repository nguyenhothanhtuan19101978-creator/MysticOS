import {
    MysticOSArchitectStrategyPromotionEngine
} from "../MysticOSArchitectStrategyPromotionEngine";

export function MysticOSArchitectStrategyPromotionTest(){

    const engine =
        new MysticOSArchitectStrategyPromotionEngine();

    const strongEvidence = {

        experimentId:
            "experiment-strong",

        cycleId:
            "cycle-001",

        observedAlignment:
            95,

        improvement:
            20,

        hypothesisSupported:
            true,

        learningEligible:
            true,

        repeatedEvidenceCount:
            3,

        failedEvidenceCount:
            0,

        createdAt:
            Date.now()

    };

    const promoted =
        engine.evaluate(
            strongEvidence
        );

    if (
        promoted.decision !==
        "PROMOTE"
    ){

        throw new Error(
            "Strong repeated evidence must be promoted"
        );

    }

    if (
        promoted.confidence < 85
    ){

        throw new Error(
            "Promoted strategy must satisfy confidence threshold"
        );

    }

    const weakEvidence = {

        ...strongEvidence,

        experimentId:
            "experiment-weak",

        observedAlignment:
            65,

        improvement:
            5,

        repeatedEvidenceCount:
            1

    };

    const weak =
        engine.evaluate(
            weakEvidence
        );

    if (
        weak.decision ===
        "PROMOTE"
    ){

        throw new Error(
            "Weak evidence must never be promoted"
        );

    }

    const contaminatedEvidence = {

        ...strongEvidence,

        experimentId:
            "experiment-contaminated",

        failedEvidenceCount:
            2

    };

    const contaminated =
        engine.evaluate(
            contaminatedEvidence
        );

    if (
        contaminated.decision ===
        "PROMOTE"
    ){

        throw new Error(
            "Failure-contaminated evidence must not be promoted"
        );

    }

    const invalidEvidence = {

        ...strongEvidence,

        experimentId:
            "experiment-invalid",

        learningEligible:
            false

    };

    const invalid =
        engine.evaluate(
            invalidEvidence
        );

    if (
        invalid.decision !==
        "REJECT"
    ){

        throw new Error(
            "Ineligible evidence must be rejected"
        );

    }

    return
        "MysticOS Architect Strategy Promotion PASS";

}
