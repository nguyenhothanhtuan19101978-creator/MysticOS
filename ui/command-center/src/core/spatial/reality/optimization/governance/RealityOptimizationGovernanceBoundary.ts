export class RealityOptimizationGovernanceBoundary {


static validate(
proposal:{ requiresGovernance: boolean }
){


return {


approved:false,


requiresReview:
proposal.requiresGovernance,


reason:
"optimization requires governance validation",


proposal

};


}

}
