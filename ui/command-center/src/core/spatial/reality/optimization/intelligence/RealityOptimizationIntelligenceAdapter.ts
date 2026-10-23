export class RealityOptimizationIntelligenceAdapter {


static adapt(
proposal:any
){


return {


civilizationId:
proposal.civilizationId,


optimization:
proposal.optimization,


gain:
proposal.expectedGain,


confidence:
proposal.confidence,


timestamp:
proposal.timestamp


};


}

}
