export class PerformanceRealityAnalyzer {


analyze(evidence:any){


return {


fps:

evidence.fps,


healthy:

evidence.fps >= 50
&&
evidence.longTasks === 0,


memory:

evidence.memory,


status:

evidence.fps >= 50

?

"PERFORMANCE_HEALTHY"

:

"PERFORMANCE_WARNING"


};


}


}

