import ReactFlow from "reactflow";
import "reactflow/dist/style.css";

import { createFlowNodes, createFlowEdges } from "./FlowAdapter";
import SystemNode from "./SystemNode";

const nodeTypes = {
  systemNode: SystemNode,
};

export default function FlowCanvas() {
  return (
    <div style={{ width: "100%", height: "100%" }}>
      <ReactFlow
        nodes={createFlowNodes()}
        edges={createFlowEdges()}
        nodeTypes={nodeTypes}
        fitView
      />
    </div>
  );
}
