export interface CivilizationRealm {
  id: string;

  name: string;

  description: string;

  destination: string;
}

export const CivilizationRealms: CivilizationRealm[] = [
  {
    id: "founder-sanctum",
    name: "ðŸ› Founder Sanctum",
    description: "Founder command origin realm",
    destination: "founder",
  },

  {
    id: "intelligence-realm",
    name: "ðŸ§  Intelligence Realm",
    description: "Knowledge and reasoning space",
    destination: "intelligence",
  },

  {
    id: "runtime-realm",
    name: "âš™ Runtime Realm",
    description: "Living system execution space",
    destination: "runtime",
  },

  {
    id: "memory-realm",
    name: "ðŸŒŠ Memory River",
    description: "Civilization memory flow",
    destination: "memory",
  },

  {
    id: "evolution-realm",
    name: "ðŸš€ Evolution Horizon",
    description: "Future civilization expansion",
    destination: "evolution",
  },
];
