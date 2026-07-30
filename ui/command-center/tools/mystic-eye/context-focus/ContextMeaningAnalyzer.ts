export interface MeaningResult {

    meaning: string;

    relevance: number;

}


export class ContextMeaningAnalyzer {


    analyze(context: unknown): MeaningResult {

        return {

            meaning:
                "semantic-context-meaning",

            relevance:
                0.5

        };

    }


}
