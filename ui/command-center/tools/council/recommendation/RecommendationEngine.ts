/**
 * MysticOS Recommendation Engine
 *
 * MXA-AUTO-002.B.1
 *
 * Advisory only.
 * No execution authority.
 */

import type {
    CouncilDecisionContext,
} from "../../../src/core/council/work/CouncilDecisionContextContract";


export interface Recommendation {

    category: string;

    priority:
        | "LOW"
        | "MEDIUM"
        | "HIGH";

    message: string;

    requiresFounderDecision: boolean;
}


export class RecommendationEngine {

    analyze(
        context: CouncilDecisionContext,
    ): Recommendation[] {

        const recommendations:
            Recommendation[] = [];

        const evidence =
            context.evidence;

        /*
         * Canonical healthy state:
         *
         * OBSERVED + INFO + decisionReady
         *
         * means Council has authoritative evidence
         * and no advisory intervention is required.
         */
        if (
            evidence.assessment === "OBSERVED"
            &&
            evidence.severity === "INFO"
            &&
            evidence.decisionReady === true
        ) {
            return recommendations;
        }


        if (
            evidence.assessment === "UNAVAILABLE"
        ) {

            recommendations.push({

                category:
                    "EVIDENCE",

                priority:
                    "HIGH",

                message:
                    "Authoritative evidence is unavailable. Evidence acquisition or authority verification requires review.",

                requiresFounderDecision:
                    false,

            });

        }


        if (
            evidence.assessment === "PARTIAL"
        ) {

            recommendations.push({

                category:
                    "EVIDENCE",

                priority:
                    "MEDIUM",

                message:
                    "Evidence is only partially observed. Additional evidence acquisition or Reality inspection is recommended.",

                requiresFounderDecision:
                    false,

            });

        }


        if (
            evidence.severity === "CRITICAL"
        ) {

            recommendations.push({

                category:
                    "SYSTEM",

                priority:
                    "HIGH",

                message:
                    "Critical evidence condition detected. Founder decision may be required after Council assessment.",

                requiresFounderDecision:
                    true,

            });

        }


        return recommendations;

    }

}