/**
 * MysticOS Architecture Intelligence
 *
 * Optimization Decision
 *
 * Represents controlled optimization choice.
 *
 * MCK-019.C.6.6.7
 */



import type {
    OptimizationGoalType
} from "./OptimizationGoal";







export interface OptimizationDecision {


    goal:
        OptimizationGoalType;



    action:string;



    confidence:number;



    approved:boolean;



    timestamp:string;


}