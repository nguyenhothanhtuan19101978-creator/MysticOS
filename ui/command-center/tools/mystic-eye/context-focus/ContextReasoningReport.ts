export interface ContextReasoningReport {

    hypothesis: unknown;

    evidence: unknown;

    confidence: number;

}


export class ContextReasoningReportBuilder {


    create(
        hypothesis: unknown,
        evidence: unknown
    ): ContextReasoningReport {

        return {

            hypothesis,

            evidence,

            confidence: 0.5

        };

    }


}
