export type MissionLayerStatus =
  "LOCKED" | "AVAILABLE" | "ACTIVE" | "COMPLETED";

export interface MissionLayer {
  id: string;

  name: string;

  realm: string;

  status: MissionLayerStatus;

  progress: number;
}

export const CivilizationMissionLayers: MissionLayer[] = [
  {
    id: "mission-origin",

    name: "Genesis Foundation",

    realm: "Founder Realm",

    status: "COMPLETED",

    progress: 100,
  },

  {
    id: "mission-intelligence",

    name: "Intelligence Awakening",

    realm: "Neural Realm",

    status: "ACTIVE",

    progress: 65,
  },

  {
    id: "mission-evolution",

    name: "Evolution Horizon",

    realm: "Future Realm",

    status: "AVAILABLE",

    progress: 0,
  },
];
