export class RealityMeshExchangeAdapter {


static exchange(
packet:any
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
