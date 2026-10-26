export class RealityEvolutionGovernanceAdapter {


static adapt(
decision:{ decision: string; approved: boolean; reason: unknown; timestamp: unknown }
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
