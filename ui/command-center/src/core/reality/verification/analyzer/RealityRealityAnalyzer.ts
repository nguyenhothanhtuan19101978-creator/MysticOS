import type { RealityMetrics } from "../contracts/RealityMetrics";


export class RealityRealityAnalyzer {



analyze(

metrics:RealityMetrics

){


let score=0;



if(metrics.canvas)

score+=25;



if(metrics.webgl)

score+=25;



if(metrics.runtimeErrors===0)

score+=20;



if(metrics.fps>=50)

score+=20;



if(metrics.recoveryTime<1000)

score+=10;



return {


score,


status:

score>=90

?

"REALITY_HEALTHY"

:

"REALITY_DEGRADED"



};



}



}

