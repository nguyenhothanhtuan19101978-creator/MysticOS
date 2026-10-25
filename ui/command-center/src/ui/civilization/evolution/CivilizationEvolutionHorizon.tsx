import type { CivilizationEvolutionNode } from "./CivilizationEvolutionNode";

const evolutionNodes: CivilizationEvolutionNode[] = [
  {
    id: "VIS-019",
    title: "Civilization Consciousness Expansion",
    description: "Expand living intelligence perception",
    horizon: "Near Future",
  },

  {
    id: "VIS-020",
    title: "Autonomous Civilization Guidance",
    description: "Strategic intelligence evolution layer",
    horizon: "Future",
  },

  {
    id: "VIS-021",
    title: "MysticOS Civilization Continuum",
    description: "Long term civilization operating system",
    horizon: "Beyond",
  },
];

export function CivilizationEvolutionHorizon() {
  return (
    <section
      data-testid="civilization-evolution-horizon"

      className="civilization-evolution-horizon"
    >
      <header>🚀 Evolution Horizon</header>

      {evolutionNodes.map((node) => (
        <article key={node.id}>
          <h3>{node.title}</h3>

          <p>{node.description}</p>

          <span>{node.horizon}</span>
        </article>
      ))}
    </section>
  );
}
