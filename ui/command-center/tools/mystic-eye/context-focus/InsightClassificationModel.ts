export interface InsightClassification {

    category: string;

    confidence: number;

}


export class InsightClassificationModel {


    classify(input: unknown): InsightClassification {

        void input;

        return {

            category: "context-derived",

            confidence: 0.5

        };

    }


}