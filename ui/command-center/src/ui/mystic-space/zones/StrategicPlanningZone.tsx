import { useEffect, useState } from "react";

import type { StrategicPlanningWorldStateProjection } from "../../../core/world/constitution/StrategicPlanningWorldStateProjectionContract";

import { strategicPlanningWorldStateProjectionSignal } from "../../../core/world/constitution/StrategicPlanningWorldStateProjectionSignal";

export function StrategicPlanningZone() {
  const [state, setState] = useState<StrategicPlanningWorldStateProjection>(
    () => strategicPlanningWorldStateProjectionSignal.getSnapshot(),
  );

  useEffect(() => {
    return strategicPlanningWorldStateProjectionSignal.subscribe(setState);
  }, []);

  return (
    <section
      data-mystic-zone="strategic-planning"

      style={{
        padding: "24px",

        borderRadius: "20px",

        background: "rgba(15,25,55,.75)",

        border: "1px solid rgba(140,170,255,.35)",

        color: "#ffffff",

        display: "grid",

        gap: "14px",

        pointerEvents: "none",
      }}
    >
      <h3>Strategic Planning</h3>

      <p>World State Projection</p>

      <strong>{state.totalPlans}</strong>

      <span>Total Plans</span>
    </section>
  );
}
