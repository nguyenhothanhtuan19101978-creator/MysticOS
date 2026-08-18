export type JSXSimulationResult =
    | "SAFE"
    | "RISK"
    | "BLOCKED";


export interface JSXRefactoringSimulation {


    originalNodeCount:number;


    projectedNodeCount:number;


    removedDependencies:number;


    addedDependencies:number;


    result:
        JSXSimulationResult;


    valid:boolean;

}