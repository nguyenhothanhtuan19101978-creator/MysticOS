import type {
    MysticOSGovernanceContext
} from "./MysticOSGovernanceContext";

import type {
    MysticOSGovernanceDecisionRecord,
    MysticOSGovernanceDecision,
    MysticOSGovernanceReason
} from "./MysticOSGovernanceDecision";

export class MysticOSGovernanceDecisionEngine {

    evaluate(
        context:MysticOSGovernanceContext
    ):MysticOSGovernanceDecisionRecord {

        let decision:
            MysticOSGovernanceDecision;

        let reason:
            MysticOSGovernanceReason;

        let executionPermitted =
            false;

        if (
            !context.constitutionCompliant
        ){

            decision =
                "REJECT";

            reason =
                "CONSTITUTION_BOUNDARY";

        }
        else if (
            context.founderReviewRequired
        ){

            decision =
                "REVIEW";

            reason =
                "REQUIRES_FOUNDER_REVIEW";

        }
        else if (
            !context.evidenceSufficient
        ){

            decision =
                "DEFER";

            reason =
                "INSUFFICIENT_EVIDENCE";

        }
        else if (
            context.contradictionDetected &&
            context.riskScore >= 70
        ){

            decision =
                "REVIEW";

            reason =
                "HIGH_RISK";

        }
        else if (
            context.dissentPresent &&
            context.conflictSeverity ===
                "CRITICAL"
        ){

            decision =
                "REVIEW";

            reason =
                "UNRESOLVED_DISSENT";

        }
        else if (
            context.evidenceReliability >= 75 &&
            context.riskScore < 50
        ){

            decision =
                "ALLOW";

            reason =
                "SUFFICIENT_EVIDENCE";

            executionPermitted =
                true;

        }
        else {

            decision =
                "DEFER";

            reason =
                "TEMPORAL_DEFERMENT";

        }

        const confidence =
            Math.max(
                0,
                Math.min(
                    100,
                    Math.round(
                        (
                            context.evidenceReliability +
                            (
                                100 -
                                context.riskScore
                            ) +
                            (
                                context.constitutionCompliant
                                    ? 100
                                    : 0
                            )
                        ) / 3
                    )
                )
            );

        return {

            decisionId:
                context.pairId +
                "-decision-" +
                Date.now(),

            pairId:
                context.pairId,

            proposalId:
                context.proposalId,

            counterProposalId:
                context.counterProposalId,

            decision,

            reason,

            confidence,

            evidenceIds:[
                ...context.evidenceIds
            ],

            dissentPresent:
                context.dissentPresent,

            executionPermitted,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
