import { IntelligenceStarNode } from "./IntelligenceStarNode";

export function CivilizationIntelligenceConstellation() {
  return (
    <section
      data-testid="civilization-intelligence-constellation"

      className="civilization-intelligence-constellation"
    >
      <div className="constellation-orbit">
        <IntelligenceStarNode />
      </div>

      <div className="constellation-node agent">âœ¦ Agent</div>

      <div className="constellation-node capability">âœ¦ Capability</div>

      <div className="constellation-node decision">âœ¦ Decision</div>

      <div className="constellation-node learning">âœ¦ Learning</div>
    </section>
  );
}
