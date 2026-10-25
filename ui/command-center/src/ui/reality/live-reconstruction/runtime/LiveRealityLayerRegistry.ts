export const LIVE_REALITY_LAYERS = [
  {
    name: "PRESENCE",
    component: "MysticOSPresence",
    active: true,
    priority: 0,
  },

  {
    name: "TEMPLE",
    component: "TempleShell",
    active: true,
    priority: 1,
  },

  {
    name: "INTELLIGENCE",
    component: "IntelligenceSurface",
    active: true,
    priority: 2,
  },

  {
    name: "CIVILIZATION",
    component: "CivilizationSurface",
    active: true,
    priority: 3,
  },

  {
    name: "COMMAND",
    component: "CommandCenterReality",
    active: true,
    priority: 4,
  },
];

export function getLiveRealityLayers() {
  return LIVE_REALITY_LAYERS;
}
