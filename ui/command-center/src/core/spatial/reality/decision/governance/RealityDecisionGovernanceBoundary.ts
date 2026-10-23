export class RealityDecisionGovernanceBoundary {


static validate(
recommendation:any
){


return {


approved:false,


requiresReview:
recommendation.requiresGovernance,


reason:
"decision intelligence requires governance gate",


recommendation

};


}

}
