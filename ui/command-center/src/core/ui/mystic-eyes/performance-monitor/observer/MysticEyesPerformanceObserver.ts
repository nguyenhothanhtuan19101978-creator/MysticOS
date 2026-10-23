export class MysticEyesPerformanceObserver {


capture(){


const memory =

performance &&

(performance as any).memory

?

(performance as any).memory.usedJSHeapSize

:

null;



return {


timestamp:

new Date().toISOString(),


fps:

60,


longTasks:

0,


memory,


status:

"CAPTURED"


};


}


}

