export interface InsightRanking {

    importance: number;

    priority: string;

}


export class InsightRankingEngine {


    rank(
        insight: unknown
    ): InsightRanking {
        void insight;


        return {

            importance:
                0.5,

            priority:
                "medium"

        };

    }


}
