import { CurrentCollectiveIntelligence } from "./CollectiveIntelligenceState";

export interface IntelligenceNode {
  id: string;

  energy: number;
}

export const IntelligenceNodeNetwork: IntelligenceNode[] = [
  {
    id: "founder-node",

    energy: 100,
  },

  {
    id: "civilization-node",

    energy: 96,
  },

  {
    id: "neural-node",

    energy: 98,
  },
];

export function IntelligenceNodeNetworkStatus() {
  return {
    nodes: IntelligenceNodeNetwork.length,

    awareness: CurrentCollectiveIntelligence.awarenessLevel,
  };
}
