import type { CivilizationMemoryEvent } from "./CivilizationMemoryEvent";

const memories: CivilizationMemoryEvent[] = [
  {
    id: "MCK-125",
    title: "Knowledge Institution Network",
    description: "Civilization knowledge foundation established",
    timestamp: "2026",
  },

  {
    id: "MCK-126",
    title: "Strategic Planning Intelligence",
    description: "Civilization strategic reasoning activated",
    timestamp: "2026",
  },

  {
    id: "MCK-CIV-VIS",
    title: "Civilization Visualization Layer",
    description: "MysticOS face manifestation",
    timestamp: "2026",
  },
];

export function CivilizationTemporalMemoryRiver() {
  return (
    <section
      data-testid="civilization-temporal-memory-river"

      className="civilization-temporal-memory-river"
    >
      {memories.map((memory) => (
        <article key={memory.id}>
          <h3>{memory.title}</h3>

          <p>{memory.description}</p>

          <span>{memory.timestamp}</span>
        </article>
      ))}
    </section>
  );
}
