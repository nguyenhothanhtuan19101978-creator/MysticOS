import type { TempleIntegrationContract } from "../../../core/reality/temple/TempleIntegrationContract";

interface Props {
  temple: TempleIntegrationContract;
}

export function TempleRealitySurface({ temple }: Props) {
  return (
    <div data-temple-reality="surface">
      <h2>Temple Living Reality</h2>

      <div>
        State:
        {temple.worldState}
      </div>

      <div>
        Presence:
        {temple.presenceLevel}
      </div>

      <div>
        Memory:
        {temple.memoryAffinity}
      </div>
    </div>
  );
}
