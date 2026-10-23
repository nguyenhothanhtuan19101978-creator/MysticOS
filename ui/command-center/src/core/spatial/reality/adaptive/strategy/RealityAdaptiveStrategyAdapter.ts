export class RealityAdaptiveStrategyAdapter {


static adapt(
proposal:any
){


return {


strategy:
proposal.adaptation,


confidence:
proposal.confidence,


timestamp:
proposal.timestamp


};


}

}
