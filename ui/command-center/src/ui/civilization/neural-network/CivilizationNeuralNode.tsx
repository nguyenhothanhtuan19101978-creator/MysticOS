import type { CivilizationNeuralNodeState } from "./NeuralNetworkState";

interface Props {
  node: CivilizationNeuralNodeState;
}

export function CivilizationNeuralNode({ node }: Props) {
  return (
    <div
      data-testid="civilization-neural-node"

      className="civilization-neural-node"

      data-state={node.state}
    >
      <div>{node.name}</div>

      <div>
        Signal:
        {node.signal}%
      </div>
    </div>
  );
}
