import type { RealitySceneNode } from "../contracts/RealitySceneNode";

export const MysticRealitySceneNodes: RealitySceneNode[] = [
  {
    id: "mystic-temple",

    type: "temple",

    position: [0, 0, 0],

    children: [],
  },

  {
    id: "presence-layer",

    type: "presence",

    position: [0, 2, 0],

    children: [],
  },

  {
    id: "intelligence-layer",

    type: "intelligence",

    position: [0, 4, 0],

    children: [],
  },

  {
    id: "civilization-layer",

    type: "civilization",

    position: [0, 6, 0],

    children: [],
  },
];
