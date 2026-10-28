export interface InsightPriority {

    priority: number;

    reason: string;

}


export class InsightPriorityRanker {


    rank(input: unknown): InsightPriority {
        void input;


        return {

            priority: 0.5,

            reason: "baseline-ranking"

        };

    }


}
