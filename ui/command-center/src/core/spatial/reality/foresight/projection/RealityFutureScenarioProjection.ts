export class RealityFutureScenarioProjection {


static project(
pattern:any
){


return {


civilizationId:
pattern.civilizationId ?? "",


scenario:
pattern.trend==="accelerating"
?
"transformation"
:
pattern.trend==="emerging"
?
"adaptation"
:
"continuity",


probability:
pattern.confidence,


timestamp:
Date.now()


};


}

}
