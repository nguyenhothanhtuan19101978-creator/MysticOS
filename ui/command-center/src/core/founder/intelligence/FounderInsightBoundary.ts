export interface FounderInsight {

    id: string;

    content: string;

    source: string;

    timestamp: number;
}



export interface InsightValidationResult {

    accepted: boolean;

    reason: string;
}



export class FounderInsightBoundary {



    static validate(
        insight: FounderInsight
    ): InsightValidationResult {


        if (!insight.id) {

            return {

                accepted: false,

                reason:
                    "Insight id missing"
            };
        }


        if (!insight.source) {

            return {

                accepted: false,

                reason:
                    "Insight source missing"
            };
        }


        return {

            accepted: true,

            reason:
                "Insight boundary approved"
        };
    }
}
