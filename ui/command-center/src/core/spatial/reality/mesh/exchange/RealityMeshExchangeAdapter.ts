export class RealityMeshExchangeAdapter {


static exchange(
packet:{ sourceNode: string; targetNodes: Array<Record<string, unknown>>; confidence: number; timestamp: unknown }
){


return {


source:
packet.sourceNode,


targets:
packet.targetNodes,


confidence:
packet.confidence,


timestamp:
packet.timestamp


};


}

}
