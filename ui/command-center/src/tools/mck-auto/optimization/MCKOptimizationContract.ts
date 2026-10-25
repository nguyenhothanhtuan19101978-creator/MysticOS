export type MCKOptimizationAction =
    | "IMPROVE_CONFIDENCE"
    | "REDUCE_RISK"
    | "REUSE_PATTERN"
    | "NO_CHANGE";


export interface MCKOptimizationContext {


    mckId:
        string;


    successRate:
        number;


    averageConfidence:
        number;


    recoveryCount:
        number;


    timestamp:
        number;

}



export interface MCKOptimizationResult {


    action:
        MCKOptimizationAction;


    improvementScore:
        number;


    recommendation:
        string;


    timestamp:
        number;

}