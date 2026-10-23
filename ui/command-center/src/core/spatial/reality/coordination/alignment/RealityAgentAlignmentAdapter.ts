interface AgentCoordinationProposal {
  coordinationMode: string;
  confidence: number;
  timestamp: number;
}

export class RealityAgentAlignmentAdapter {
  static align(proposal: AgentCoordinationProposal) {
    return {
      mode: proposal.coordinationMode,
      confidence: proposal.confidence,
      timestamp: proposal.timestamp,
    };
  }
}