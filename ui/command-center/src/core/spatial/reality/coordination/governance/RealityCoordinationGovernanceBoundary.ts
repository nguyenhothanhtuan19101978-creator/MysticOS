export class RealityCoordinationGovernanceBoundary {


static validate(
proposal:any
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
