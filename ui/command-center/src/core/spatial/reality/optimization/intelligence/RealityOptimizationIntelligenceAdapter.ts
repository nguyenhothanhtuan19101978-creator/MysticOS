export class RealityOptimizationIntelligenceAdapter {


static adapt(
proposal:{ civilizationId: string; optimization: unknown; expectedGain: unknown; confidence: number; timestamp: unknown }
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
