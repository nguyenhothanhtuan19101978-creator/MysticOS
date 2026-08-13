export class RealityAdaptiveExecutionBoundary {


static validate(
proposal:any
){


return {


allowed:
proposal.requiresGovernance
?
false
:
true,


requiresReview:
proposal.requiresGovernance,


proposal

};


}

}
