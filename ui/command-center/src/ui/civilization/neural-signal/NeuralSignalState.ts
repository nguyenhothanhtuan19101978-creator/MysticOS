export type NeuralSignalStatus =
  "IDLE" | "FLOWING" | "AMPLIFIED" | "SYNCHRONIZED";

export interface NeuralSignal {
  source: string;

  target: string;

  intensity: number;

  status: NeuralSignalStatus;
}

export const CivilizationNeuralSignals: NeuralSignal[] = [
  {
    source: "Founder Genesis",

    target: "Intelligence Realm",

    intensity: 90,

    status: "SYNCHRONIZED",
  },

  {
    source: "Intelligence Realm",

    target: "Memory River",

    intensity: 75,

    status: "FLOWING",
  },

  {
    source: "Memory River",

    target: "Evolution Horizon",

    intensity: 40,

    status: "AMPLIFIED",
  },
];
