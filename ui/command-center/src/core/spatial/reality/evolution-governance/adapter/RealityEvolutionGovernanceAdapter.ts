export class RealityEvolutionGovernanceAdapter {


static adapt(
decision:any
){


return {


status:
decision.decision,


approved:
decision.approved,


reason:
decision.reason,


timestamp:
decision.timestamp


};


}

}
