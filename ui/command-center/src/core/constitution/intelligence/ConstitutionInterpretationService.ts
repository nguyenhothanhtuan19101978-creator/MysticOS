/**
 * MysticOS Constitution Intelligence
 *
 * Constitution Interpretation Service v1.0
 *
 * Responsibility:
 * - Convert Constitution Evidence into Intelligence Insight
 * - Preserve evidence traceability
 * - Provide read-only interpretation
 *
 * Boundary:
 * - NO mutation
 * - NO healing execution
 * - NO governance authority
 */

import type {
    ConstitutionInsight,
    ConstitutionInsightSeverity
} from "./ConstitutionInsight";


export interface ConstitutionEvidenceInput {

    evidenceId: string;

    status:
        | "HEALTHY"
        | "WARNING"
        | "CRITICAL"
        | string;

    confidence: number;

    timestamp?: number;
}


/**
 * Constitution Interpretation Service
 *
 * Evidence -> Insight
 */
export class ConstitutionInterpretationService {


    public interpret(
        evidence: ConstitutionEvidenceInput
    ): ConstitutionInsight {


        return {

            evidenceId:
                evidence.evidenceId,


            severity:
                this.resolveSeverity(
                    evidence.status
                ),


            summary:
                this.createSummary(
                    evidence.status
                ),


            explanation:
                this.createExplanation(
                    evidence.status
                ),


            affectedDomains:
                this.resolveDomains(
                    evidence.status
                ),


            confidence:
                evidence.confidence,


            readonly: true,


            createdAt:
                evidence.timestamp ??
                Date.now()
        };
    }



    private resolveSeverity(
        status: string
    ): ConstitutionInsightSeverity {


        const normalized =
            status.toUpperCase();


        if (
            normalized === "CRITICAL"
        ) {
            return "CRITICAL";
        }


        if (
            normalized === "WARNING"
        ) {
            return "WARNING";
        }


        return "INFO";
    }



    private createSummary(
        status: string
    ): string {


        switch (
            status.toUpperCase()
        ) {

            case "CRITICAL":

                return (
                    "Constitution health degraded."
                );


            case "WARNING":

                return (
                    "Constitution requires observation."
                );


            default:

                return (
                    "Constitution state stable."
                );
        }
    }



    private createExplanation(
        status: string
    ): string {


        switch (
            status.toUpperCase()
        ) {

            case "CRITICAL":

                return (
                    "Constitution evidence indicates " +
                    "a degraded governance condition " +
                    "requiring review."
                );


            case "WARNING":

                return (
                    "Constitution evidence indicates " +
                    "a condition requiring monitoring."
                );


            default:

                return (
                    "Constitution evidence indicates " +
                    "normal operational state."
                );
        }
    }



    private resolveDomains(
        status: string
    ): string[] {


        switch (
            status.toUpperCase()
        ) {

            case "CRITICAL":

                return [
                    "runtime",
                    "governance",
                    "constitution"
                ];


            case "WARNING":

                return [
                    "runtime",
                    "observation"
                ];


            default:

                return [
                    "constitution"
                ];
        }
    }
}