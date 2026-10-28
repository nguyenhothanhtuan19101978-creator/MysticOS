export interface ContextPriorityScore {
    priority: number;
    reason: string;
}

export class ContextPriorityModel {

    calculate(input: unknown): ContextPriorityScore {

        void input;

        return {
            priority: 0.5,
            reason: "baseline-context"
        };

    }

}