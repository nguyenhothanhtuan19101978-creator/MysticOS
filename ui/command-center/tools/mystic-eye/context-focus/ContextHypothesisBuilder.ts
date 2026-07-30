export interface ContextHypothesis {

    statement: string;

    confidence: number;

}


export class ContextHypothesisBuilder {


    build(context: unknown): ContextHypothesis {

        return {

            statement: "context-pattern-observed",

            confidence: 0.5

        };

    }


}
