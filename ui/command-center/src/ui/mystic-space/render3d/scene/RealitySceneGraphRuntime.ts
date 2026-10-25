import type { RealitySceneNode } from "../contracts/RealitySceneNode";

export class RealitySceneGraphRuntime {
  root: RealitySceneNode = {
    id: "reality-root",

    type: "root",

    position: [0, 0, 0],

    children: [],
  };

  add(node: RealitySceneNode) {
    this.root.children.push(node);
  }

  getRoot() {
    return this.root;
  }
}
