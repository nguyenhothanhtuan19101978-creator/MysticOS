export interface PlanningStrategyContract {
    id: string;

    name: string;

    objective: string;

    steps: string[];

    confidence: number;
}