interface MysticOSSceneTraversalNode {
  id: string;
  children?: MysticOSSceneTraversalNode[];
  visible?: boolean;
}

export class MysticOSSceneTraversalEngine {
  walk(node: MysticOSSceneTraversalNode) {
    return {
      nodeId: node.id,
      children: node.children,
      visible: node.visible
    };
  }
}