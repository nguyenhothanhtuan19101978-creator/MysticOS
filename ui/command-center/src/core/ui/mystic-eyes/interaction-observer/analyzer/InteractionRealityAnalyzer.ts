export class InteractionRealityAnalyzer {


analyze(events:any[]){


return {


totalEvents:
events.length,


lastAction:

events.length

?

events[events.length-1]

:

null,


status:

"OBSERVED"


};


}


}

