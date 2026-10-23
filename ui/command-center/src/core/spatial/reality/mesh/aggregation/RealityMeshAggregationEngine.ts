interface RealityMeshPacket {
  knowledgeValue: number;
}

export class RealityMeshAggregationEngine {
  static aggregate(packets: RealityMeshPacket[]) {
    return {
      packetCount: packets.length,
      collectiveValue: packets.length
        ? packets.reduce((total, packet) => total + packet.knowledgeValue, 0) / packets.length
        : 0,
      timestamp: Date.now(),
    };
  }
}