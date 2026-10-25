export interface SpatialSceneNode {
  id: string;

  type: string;

  position: {
    x: number;

    y: number;

    z: number;
  };

  visible: boolean;
}

export interface SpatialScene {
  id: string;

  name: string;

  nodes: SpatialSceneNode[];

  active: boolean;
}

export class SpatialRealitySceneComposer {
  private scene: SpatialScene;

  constructor() {
    this.scene = {
      id: "mysticos-world",

      name: "MysticOS Living Reality",

      nodes: [],

      active: true,
    };
  }

  registerNode(node: SpatialSceneNode) {
    this.scene.nodes.push(node);
  }

  getScene() {
    return this.scene;
  }

  activate() {
    this.scene.active = true;
  }
}

export const spatialRealitySceneComposer = new SpatialRealitySceneComposer();
