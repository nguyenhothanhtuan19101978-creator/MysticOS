import { NeuralNode } from "./NeuralNode";

import { NeuralConnection } from "./NeuralConnection";

export function CivilizationNeuralField() {
  return (
    <section
      data-testid="civilization-neural-field"

      className="civilization-neural-field"
    >
      <NeuralNode
        label="Agent"

        type="agent"
      />

      <NeuralConnection />

      <NeuralNode
        label="Decision"

        type="decision"
      />

      <NeuralConnection />

      <NeuralNode
        label="Memory"

        type="memory"
      />

      <NeuralConnection />

      <NeuralNode
        label="Learning"

        type="learning"
      />

      <NeuralConnection />

      <NeuralNode
        label="Evolution"

        type="evolution"
      />
    </section>
  );
}
