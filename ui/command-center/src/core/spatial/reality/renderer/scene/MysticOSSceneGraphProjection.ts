interface MysticOSSceneNode {
  id: string;
  children?: MysticOSSceneNode[];
  visible?: boolean;
}

export class MysticOSSceneGraphProjection {
  project(nodes: MysticOSSceneNode[]) {
    return {
      count: nodes.length,
      state: "scene-graph-ready"
    };
  }
}