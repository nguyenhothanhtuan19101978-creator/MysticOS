import ReactFlow, {
  Background,
  Controls,
  MiniMap,
} from "reactflow";

import "reactflow/dist/style.css";

import {
  createFlowNodes,
  createFlowEdges,
} from "./FlowAdapter";

import CommandNode from "./CommandNode";

const nodeTypes = {
  command: CommandNode,
};

export default function SpatialScene() {
  const nodes = createFlowNodes();

  const edges = createFlowEdges();

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />

        <MiniMap />

        <Controls />
      </ReactFlow>
    </div>
  );
}