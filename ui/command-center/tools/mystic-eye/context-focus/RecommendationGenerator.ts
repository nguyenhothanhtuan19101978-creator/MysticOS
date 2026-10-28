export interface Recommendation {

    action: string;

    rationale: string;

}


export class RecommendationGenerator {


    generate(
        evaluation: unknown
    ): Recommendation {
        void evaluation;



        return {

            action:
                "recommended-option",

            rationale:
                "context-based-analysis"

        };

    }


}
