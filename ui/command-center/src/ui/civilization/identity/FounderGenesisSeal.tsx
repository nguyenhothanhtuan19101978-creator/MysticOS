import { GenesisSignature } from "./GenesisSignature";

import "./FounderGenesisSeal.css";

export function FounderGenesisSeal() {
  return (
    <section
      data-testid="founder-genesis-seal"

      className="founder-genesis-seal"
    >
      <div>🏛 MysticOS Civilization Origin</div>

      <GenesisSignature
        name="NGUYỄN HỒ THANH TUẤN"

        title="Founder Genesis Mark"
      />
    </section>
  );
}
