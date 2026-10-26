export class RealityAgentAlignmentAdapter {


static align(
proposal:{ coordinationMode: string; confidence: number; timestamp: unknown }
){


return {


mode:
proposal.coordinationMode,


confidence:
proposal.confidence,


timestamp:
proposal.timestamp


};


}

}
