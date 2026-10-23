export interface AgentExecutionStep {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly order: number;
}