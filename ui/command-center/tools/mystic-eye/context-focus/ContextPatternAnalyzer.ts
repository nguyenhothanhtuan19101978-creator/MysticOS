export interface ContextPattern {
    type: string;
    frequency: number;
}


export class ContextPatternAnalyzer {

    analyze(context: unknown): ContextPattern {

        return {
            type: typeof context,
            frequency: 1
        };

    }

}
