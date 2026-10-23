export type JSXSimulationResult =
    | "SAFE"
    | "RISK"
    | "BLOCKED";


export interface JSXRefactoringSimulation {

    readonly originalNodeCount: number;

    readonly projectedNodeCount: number;

    readonly removedDependencies: number;

    readonly addedDependencies: number;

    readonly result: JSXSimulationResult;

    readonly safe: boolean;

    readonly targetNodeId: string;

    readonly valid: boolean;

}
