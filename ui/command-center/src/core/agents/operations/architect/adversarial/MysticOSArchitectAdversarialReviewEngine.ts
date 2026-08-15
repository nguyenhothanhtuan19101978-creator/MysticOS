import type {
    MysticOSArchitectIndependentReview
} from "./MysticOSArchitectIndependentReview";

import type {
    MysticOSArchitectAdversarialChallenge
} from "./MysticOSArchitectAdversarialChallenge";

export class MysticOSArchitectAdversarialReviewEngine {

    challenge(
        source:MysticOSArchitectIndependentReview,
        target:MysticOSArchitectIndependentReview
    ):MysticOSArchitectAdversarialChallenge {

        if (
            !source.sealed ||
            !target.sealed
        ){

            throw new Error(
                "Only sealed reviews may enter adversarial review."
            );

        }

        if (
            source.pairId !==
            target.pairId
        ){

            throw new Error(
                "Architects from different pairs cannot directly challenge each other."
            );

        }

        if (
            source.architectId ===
            target.architectId
        ){

            throw new Error(
                "An architect cannot adversarially challenge itself."
            );

        }

        const severity =
            source.position ===
            target.position
                ? "LOW"
                : (
                    source.confidence >= 80 &&
                    target.confidence >= 80
                )
                    ? "HIGH"
                    : "MEDIUM";

        return {

            challengeId:
                source.reviewId +
                "-challenge-" +
                target.reviewId,

            sourceReviewId:
                source.reviewId,

            targetArchitectId:
                target.architectId,

            challenge:
                target.position ===
                "SUPPORT"
                    ? "Challenge supporting assumptions and identify failure modes."
                    : "Challenge opposition assumptions and identify missed benefits.",

            challengedClaim:
                target.weaknesses[0] ??
                target.strengths[0] ??
                "Primary architectural position.",

            severity,

            evidenceIds:
                [
                    ...source.evidenceIds,
                    ...target.evidenceIds
                ],

            requiresResponse:
                severity ===
                "HIGH" ||
                severity ===
                "CRITICAL",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    determineOutcome(
        a:MysticOSArchitectIndependentReview,
        b:MysticOSArchitectIndependentReview,
        challenges:MysticOSArchitectAdversarialChallenge[]
    ){

        if (
            !a.sealed ||
            !b.sealed
        ){

            throw new Error(
                "Unsealed reviews cannot produce an adversarial outcome."
            );

        }

        const criticalChallenge =
            challenges.some(
                challenge =>
                    challenge.severity ===
                    "CRITICAL"
            );

        const highChallenge =
            challenges.some(
                challenge =>
                    challenge.severity ===
                    "HIGH"
            );

        if (
            criticalChallenge
        ){

            return {

                outcome:
                    "DEADLOCK" as const,

                reason:
                    "Critical unresolved challenge remains.",

                requiresGovernanceEscalation:
                    true

            };

        }

        if (
            a.position ===
            b.position &&
            !highChallenge
        ){

            return {

                outcome:
                    "CONSENSUS" as const,

                reason:
                    "Both architects independently reached compatible positions.",

                requiresGovernanceEscalation:
                    false

            };

        }

        if (
            highChallenge
        ){

            return {

                outcome:
                    "DISSENT" as const,

                reason:
                    "High-severity architectural challenge remains unresolved.",

                requiresGovernanceEscalation:
                    true

            };

        }

        return {

            outcome:
                "CONDITIONAL" as const,

            reason:
                "Architect positions differ but can proceed only with explicit conditions.",

            requiresGovernanceEscalation:
                true

        };

    }

}
