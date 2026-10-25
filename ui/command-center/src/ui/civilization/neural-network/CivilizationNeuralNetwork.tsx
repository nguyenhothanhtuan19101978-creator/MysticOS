import { CivilizationNeuralNodes } from "./NeuralNetworkState";

import { CivilizationNeuralNode } from "./CivilizationNeuralNode";

export function CivilizationNeuralNetwork() {
  return (
    <section
      data-testid="civilization-neural-network"

      className="civilization-neural-network"
    >
      <h2>ðŸ§  Civilization Neural Network</h2>

      {CivilizationNeuralNodes.map((node) => (
        <CivilizationNeuralNode
          key={node.id}

          node={node}
        />
      ))}
    </section>
  );
}
