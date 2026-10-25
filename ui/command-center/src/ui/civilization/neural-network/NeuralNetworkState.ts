export type NeuralNodeState =
  "DORMANT" | "ACTIVE" | "TRANSMITTING" | "HARMONIZED";

export interface CivilizationNeuralNodeState {
  id: string;

  name: string;

  state: NeuralNodeState;

  signal: number;
}

export const CivilizationNeuralNodes: CivilizationNeuralNodeState[] = [
  {
    id: "founder",
    name: "ðŸ› Founder Genesis",
    state: "ACTIVE",
    signal: 100,
  },

  {
    id: "intelligence",
    name: "ðŸ§  Intelligence Realm",
    state: "TRANSMITTING",
    signal: 80,
  },

  {
    id: "memory",
    name: "ðŸŒŠ Memory River",
    state: "HARMONIZED",
    signal: 90,
  },

  {
    id: "evolution",
    name: "ðŸš€ Evolution Horizon",
    state: "DORMANT",
    signal: 30,
  },
];
