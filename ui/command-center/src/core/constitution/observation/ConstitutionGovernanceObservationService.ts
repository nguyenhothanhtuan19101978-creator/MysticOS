/**
 * MysticOS Constitution Governance Observation
 *
 * Governance Observation Service v1.0
 *
 * Responsibility:
 * - Combine Intelligence Insight
 * - Combine Reasoning Insight
 * - Produce Governance Observation Record
 *
 * Boundary:
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


import type {
    ConstitutionInsight
} from "../intelligence/ConstitutionInsight";


import type {
    ConstitutionReasoningInsight
} from "../reasoning/ConstitutionReasoningInsight";


import type {
    ConstitutionGovernanceObservation,
    ConstitutionObservationStatus
} from "./ConstitutionGovernanceObservation";



export class ConstitutionGovernanceObservationService {


    public createObservation(
        insight: ConstitutionInsight,
        reasoning: ConstitutionReasoningInsight
    ): ConstitutionGovernanceObservation {


        return {

            observationId:
                this.createObservationId(),


            evidenceId:
                insight.evidenceId,


            status:
                this.resolveStatus(
                    reasoning.reasoningLevel
                ),


            insight,

            reasoning,


            summary:
                this.createSummary(
                    reasoning
                ),


            confidence:
                Math.min(
                    insight.confidence,
                    reasoning.confidence
                ),


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }



    private resolveStatus(
        level:
            ConstitutionReasoningInsight["reasoningLevel"]
    ): ConstitutionObservationStatus {


        switch (level) {

            case "ESCALATION":
                return "ESCALATION";


            case "ATTENTION":
                return "ATTENTION";


            default:
                return "NORMAL";
        }
    }



    private createSummary(
        reasoning: ConstitutionReasoningInsight
    ): string {


        switch (
            reasoning.reasoningLevel
        ) {

            case "ESCALATION":

                return (
                    "Constitution governance observation requires escalation review."
                );


            case "ATTENTION":

                return (
                    "Constitution governance observation requires monitoring."
                );


            default:

                return (
                    "Constitution governance observation is stable."
                );
        }
    }



    private createObservationId(): string {

        return (
            "constitution-observation-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 10)
        );
    }
}