export interface ArgumentEvaluation {
    argument: string;
    strength: number;
}

export class ArgumentEvaluationModel {
    evaluate(
        argument: unknown,
    ): ArgumentEvaluation {
        void argument;

        return {
            argument: "intelligence-argument",
            strength: 0.5,
        };
    }
}