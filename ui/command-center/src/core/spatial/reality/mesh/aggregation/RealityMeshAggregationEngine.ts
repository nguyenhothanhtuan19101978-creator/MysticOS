export class RealityMeshAggregationEngine {


static aggregate(
 packets:Array<{ knowledgeValue: number }>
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
