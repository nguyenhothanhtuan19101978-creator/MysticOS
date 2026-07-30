export interface ContextPriorityScore {
    priority: number;
    reason: string;
}

export class ContextPriorityModel {

    calculate(input: unknown): ContextPriorityScore {

        return {
            priority: 0.5,
            reason: "baseline-context"
        };

    }

}
