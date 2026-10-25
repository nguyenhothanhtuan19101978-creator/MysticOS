import { NexusCore } from "./NexusCore";

export function CivilizationCommandNexus() {
  return (
    <section
      data-testid="civilization-command-nexus"

      className="civilization-command-nexus"
    >
      <NexusCore />

      <div className="nexus-domain temple">ðŸ› Temple</div>

      <div className="nexus-domain intelligence">âœ¦ Intelligence</div>

      <div className="nexus-domain memory">â—‡ Memory</div>

      <div className="nexus-domain evolution">â—ˆ Evolution</div>
    </section>
  );
}
