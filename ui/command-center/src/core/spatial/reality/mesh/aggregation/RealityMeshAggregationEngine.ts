export class RealityMeshAggregationEngine {


static aggregate(
packets:any[]
){


return {


packetCount:
packets.length,


collectiveValue:
packets.length
?
packets.reduce(
(a,b)=>a+b.knowledgeValue,
0
)/packets.length
:
0,


timestamp:
Date.now()


};


}

}
