interface RealityMeshExchangePacket {
  sourceNode: string;
  targetNodes: string[];
  confidence: number;
  timestamp: number;
}

export class RealityMeshExchangeAdapter {
  static exchange(packet: RealityMeshExchangePacket) {
    return {
      source: packet.sourceNode,
      targets: packet.targetNodes,
      confidence: packet.confidence,
      timestamp: packet.timestamp,
    };
  }
}