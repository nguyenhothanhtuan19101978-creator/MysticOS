export interface Recommendation {

    action: string;

    rationale: string;

}


export class RecommendationGenerator {


    generate(
        evaluation: unknown
    ): Recommendation {


        return {

            action:
                "recommended-option",

            rationale:
                "context-based-analysis"

        };

    }


}
