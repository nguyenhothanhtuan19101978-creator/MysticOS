export class RealityAgentAlignmentAdapter {


static align(
proposal:any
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
