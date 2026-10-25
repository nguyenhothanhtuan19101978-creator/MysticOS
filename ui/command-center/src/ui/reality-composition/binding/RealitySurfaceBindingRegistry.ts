export const REALITY_SURFACE_BINDINGS = [
  {
    surface: "FacePresence",

    component: "FaceRootActivationSurface",

    layer: "FACE_PRESENCE",
  },

  {
    surface: "LivingCommandSpace",

    component: "MysticLivingCommandSpace",

    layer: "LIVING_WORLD",
  },

  {
    surface: "TempleReality",

    component: "TempleShell",

    layer: "TEMPLE_REALITY",
  },

  {
    surface: "BrainIntelligence",

    component: "UnifiedIntelligencePanel",

    layer: "BRAIN_INTELLIGENCE",
  },
];

export function getRealityBindings() {
  return REALITY_SURFACE_BINDINGS;
}
