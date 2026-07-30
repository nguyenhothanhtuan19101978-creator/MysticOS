export interface ContextQualityScore {

    score: number;

    factors: string[];

}


export class ContextQualityScorer {


    score(input: unknown): ContextQualityScore {

        return {

            score: 0.5,

            factors: [
                "confidence",
                "consistency",
                "relevance"
            ]

        };

    }


}
