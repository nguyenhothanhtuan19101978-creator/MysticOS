
import type {
TemplePerformanceMetric
}
from "./TemplePerformanceMetric";


import type {
TempleOptimizationTarget
}
from "./TempleOptimizationTarget";


export class TempleOptimizationEngine {



analyze(
metric:TemplePerformanceMetric,
target:TempleOptimizationTarget
){


const gap =
target.desired -
metric.efficiency;



return {


improvementNeeded:
gap > 0,


gain:
Math.max(
gap,
0
),


timestamp:
Date.now()


};


}


}

