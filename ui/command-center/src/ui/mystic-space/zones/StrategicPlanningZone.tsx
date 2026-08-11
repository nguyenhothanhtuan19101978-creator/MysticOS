import {
  useEffect,
  useState
} from "react";

import type {
  StrategicPlanningWorldStateProjection
} from "../../../core/world/constitution/StrategicPlanningWorldStateProjectionContract";

import {
  strategicPlanningWorldStateProjectionSignal
} from "../../../core/world/constitution/StrategicPlanningWorldStateProjectionSignal";

export function StrategicPlanningZone() {

  const [
    state,
    setState
  ] = useState<StrategicPlanningWorldStateProjection>(
    () =>
      strategicPlanningWorldStateProjectionSignal.getSnapshot()
  );

  useEffect(() => {

    return strategicPlanningWorldStateProjectionSignal.subscribe(
      setState
    );

  }, []);

  return (
    <section
      data-mystic-zone="strategic-planning"
      style={{
        display: "grid",
        gap: "12px",
        padding: "20px",
        border: "1px solid rgba(120, 160, 255, 0.25)",
        borderRadius: "16px",
        background: "rgba(20, 30, 55, 0.35)"
      }}
    >
      <header>
        <h2>Strategic Planning</h2>
        <p>World State Projection</p>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "10px"
        }}
      >
        <div>
          <strong>{state.totalPlans}</strong>
          <div>Total Plans</div>
        </div>

        <div>
          <strong>{state.activePlans}</strong>
          <div>Active</div>
        </div>

        <div>
          <strong>{state.completedPlans}</strong>
          <div>Completed</div>
        </div>
      </div>

      {state.plans.length === 0 ? (
        <p>
          No strategic plans currently projected.
        </p>
      ) : (
        <div>
          {state.plans.map(plan => (
            <article key={plan.planId}>
              <strong>{plan.title}</strong>
              <div>{plan.objective}</div>
              <div>Status: {plan.status}</div>
              <div>
                Progress: {plan.progress.toFixed(1)}%
              </div>
              <div>
                Milestones: {plan.milestoneCount}
                {" · "}
                Completed: {plan.completedMilestones}
              </div>
            </article>
          ))}
        </div>
      )}

      <small>
        Projection timestamp: {state.timestamp}
      </small>
    </section>
  );
}
