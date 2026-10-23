import { useState } from "react";
import {
  strategicAwarenessCommandBridgeBinding
} from "../binding/StrategicAwarenessCommandBridgeBinding";

export function StrategicAwarenessCommandSurface() {
  const [result] = useState(() =>
    strategicAwarenessCommandBridgeBinding.execute({
      commandId: crypto.randomUUID(),
      issuedAt: Date.now(),
      command: "OBSERVE_STRATEGIC_STATE"
    })
  );

  return (
    <section
      data-mystic-surface="strategic-awareness-command"
      style={{
        display: "grid",
        gap: "12px",
        padding: "20px",
        border: "1px solid rgba(120,160,255,.25)",
        borderRadius: "16px"
      }}
    >
      <h2>Strategic Awareness Command</h2>
      <div>Status: {result.status}</div>
      <div>{result.message}</div>
    </section>
  );
}
