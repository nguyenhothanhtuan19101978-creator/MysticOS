import type {
    MysticOSArchitectPromotionEvidence,
    MysticOSArchitectPromotionResult
} from "./MysticOSArchitectPromotionContract";

export class MysticOSArchitectStrategyPromotionEvaluator {

    evaluate(
        evidence:
            MysticOSArchitectPromotionEvidence
    ):MysticOSArchitectPromotionResult {

        const alignmentScore =
            Math.min(
                evidence.observedAlignment *
                0.5,
                50
            );

        const repetitionScore =
            Math.min(
                evidence.repeatedEvidenceCount *
                10,
                30
            );

        const improvementScore =
            Math.min(
                Math.max(
                    evidence.improvement,
                    0
                ),
                20
            );

        const failurePenalty =
            evidence.failedEvidenceCount *
            15;

        const evidenceScore =
            Math.max(
                0,
                Math.round(
                    alignmentScore +
                    repetitionScore +
                    improvementScore -
                    failurePenalty
                )
            );

        let decision:
            "REJECT"
            | "CANDIDATE"
            | "PROMOTE";

        if (
            !evidence.learningEligible
        ){

            decision =
                "REJECT";

        } else if (
            evidenceScore >= 80 &&
            evidence.hypothesisSupported &&
            evidence.repeatedEvidenceCount >= 3 &&
            evidence.failedEvidenceCount === 0
        ){

            decision =
                "PROMOTE";

        } else if (
            evidenceScore >= 50
        ){

            decision =
                "CANDIDATE";

        } else {

            decision =
                "REJECT";

        }

        const confidence =
            Math.min(
                100,
                Math.round(
                    evidenceScore *
                    1.1
                )
            );

        return {

            experimentId:
                evidence.experimentId,

            decision,

            evidenceScore,

            confidence,

            reason:
                decision === "PROMOTE"
                    ? "Evidence satisfies autonomous strategy promotion threshold."
                    : decision === "CANDIDATE"
                        ? "Evidence is useful but insufficient for strategy promotion."
                        : "Evidence is insufficient or contaminated by failure.",

            governanceRequired:
                decision === "PROMOTE",

            evaluatedAt:
                Date.now()

        };

    }

}
