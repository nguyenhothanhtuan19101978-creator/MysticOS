export const MYSTICOS_EXISTING_BINDINGS = [
  {
    id: "temple",

    component: "TempleShell",

    source: "src/ui/temple/components/TempleShell.tsx",

    layer: "TEMPLE_REALITY",

    enabled: true,
  },

  {
    id: "space",

    component: "MysticSpace",

    source: "src/ui/mystic-space",

    layer: "LIVING_WORLD",

    enabled: true,
  },

  {
    id: "presence",

    component: "MysticOSPresence",

    source: "src/ui/face",

    layer: "PRESENCE",

    enabled: true,
  },

  {
    id: "intelligence",

    component: "IntelligenceSurface",

    source: "src/ui/intelligence",

    layer: "BRAIN",

    enabled: true,
  },
];

export function getExistingBindings() {
  return MYSTICOS_EXISTING_BINDINGS;
}
