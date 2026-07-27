/**
 * MysticOS Architecture Intelligence
 *
 * Optimization Goal Model
 *
 * Defines architecture improvement targets.
 *
 * MCK-019.C.6.6.7
 */



export type OptimizationGoalType =


    "REDUCE_COMPLEXITY"


    |


    "IMPROVE_DEPENDENCY"


    |


    "STRENGTHEN_LAYERING"


    |


    "IMPROVE_STABILITY"

    
    |


    "NO_OPTIMIZATION";







export interface OptimizationGoal {


    type:
        OptimizationGoalType;



    priority:
        "LOW"
        |
        "MEDIUM"
        |
        "HIGH";



    description:string;



    createdAt:string;


}