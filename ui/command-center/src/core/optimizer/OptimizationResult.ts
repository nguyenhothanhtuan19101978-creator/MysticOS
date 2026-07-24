// src/core/optimizer/OptimizationResult.ts


export interface OptimizationResult {


    ruleId:string;


    improved:boolean;


    previousScore:number;


    newScore:number;


    recommendation:string;


    timestamp:number;


}