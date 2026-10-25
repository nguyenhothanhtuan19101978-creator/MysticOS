import type { CivilizationIntelligenceStar } from "./CivilizationIntelligenceStar";

const stars: CivilizationIntelligenceStar[] = [
  {
    id: "INT-001",
    name: "Core Intelligence",
    domain: "Reasoning",
    status: "Active",
  },

  {
    id: "INT-002",
    name: "Strategic Intelligence",
    domain: "Planning",
    status: "Active",
  },

  {
    id: "INT-003",
    name: "Governance Intelligence",
    domain: "Constitution",
    status: "Active",
  },

  {
    id: "INT-004",
    name: "Learning Intelligence",
    domain: "Evolution",
    status: "Active",
  },
];

export function CivilizationIntelligenceConstellation() {
  return (
    <section
      data-testid="civilization-intelligence-constellation"

      className="civilization-intelligence-constellation"
    >
      <header>✨ Intelligence Constellation Nexus</header>

      <div className="constellation-field">
        {stars.map((star) => (
          <article
            key={star.id}

            className="intelligence-star"
          >
            <div>✦ {star.name}</div>

            <p>
              Domain:
              {star.domain}
            </p>

            <span>{star.status}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
