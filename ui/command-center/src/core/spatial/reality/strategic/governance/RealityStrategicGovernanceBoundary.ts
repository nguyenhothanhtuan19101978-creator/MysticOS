export class RealityStrategicGovernanceBoundary {


static validate(
recommendation:{ requiresGovernance: boolean }
){


return {


approved:false,


requiresReview:
recommendation.requiresGovernance,


reason:
"strategic intelligence requires governance approval",


recommendation

};


}

}
