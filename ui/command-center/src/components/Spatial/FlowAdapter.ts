import type { Node, Edge } from "reactflow";

import { graphEngine } from "../../core/graph";

export function createFlowNodes(): Node[] {
  return graphEngine.nodes().map((node, index) => ({
    id: node.id,

    type: "command",

    position: {
      x: 120 + (index % 4) * 260,
      y: 120 + Math.floor(index / 4) * 180,
    },

    draggable: true,

    data: {
      id: node.id,

      label: node.label,

      status: node.status,

      type: node.type,
    },
  }));
}

export function createFlowEdges(): Edge[] {
  return graphEngine.edges().map((edge) => ({
    id: edge.id,

    source: edge.source,

    target: edge.target,

    animated: true,

    style: {
      stroke: "#3b82f6",
      strokeWidth: 2,
    },
  }));
}
