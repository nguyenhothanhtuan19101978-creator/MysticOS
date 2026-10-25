export type RealmDiscoveryState = "LOCKED" | "DISCOVERED" | "ACTIVE";

export interface CivilizationRealmNode {
  id: string;

  name: string;

  position: {
    x: number;
    y: number;
  };

  state: RealmDiscoveryState;
}

export const CivilizationWorldNodes: CivilizationRealmNode[] = [
  {
    id: "founder",

    name: "ðŸ› Founder Sanctum",

    position: {
      x: 50,
      y: 50,
    },

    state: "ACTIVE",
  },

  {
    id: "intelligence",

    name: "ðŸ§  Intelligence Realm",

    position: {
      x: 30,
      y: 35,
    },

    state: "DISCOVERED",
  },

  {
    id: "memory",

    name: "ðŸŒŠ Memory River",

    position: {
      x: 70,
      y: 40,
    },

    state: "DISCOVERED",
  },

  {
    id: "evolution",

    name: "ðŸš€ Evolution Horizon",

    position: {
      x: 50,
      y: 20,
    },

    state: "LOCKED",
  },
];
