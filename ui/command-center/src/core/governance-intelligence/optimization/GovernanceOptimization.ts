export type OptimizationStatus =

    | "OPTIMAL"

    | "IMPROVEMENT_REQUIRED";





export interface GovernanceOptimization {


    id:string;



    status:

        OptimizationStatus;



    score:number;



    suggestions:string[];



    timestamp:number;



}

