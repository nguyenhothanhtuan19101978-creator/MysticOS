export class RealityCoordinationGovernanceBoundary {


static validate(
proposal:{ requiresGovernance: boolean }
){


return {


approved:false,


requiresReview:
proposal.requiresGovernance,


reason:
"coordination requires governance approval",


proposal

};


}

}
