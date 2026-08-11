import {
  runtimeStrategicPlanningEngine
} from "../../../core/runtime/RuntimeStrategicPlanningEngine";

import {
  StrategicPlanningWorldStateProjectionAdapter
} from "../../../core/world/constitution/StrategicPlanningWorldStateProjectionAdapter";

const projectionAdapter =
  new StrategicPlanningWorldStateProjectionAdapter();

export function StrategicPlanningZone() {

  const state =
    projectionAdapter.project(
      runtimeStrategicPlanningEngine
    );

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
          <strong>{state.summary.total}</strong>
          <div>Total Plans</div>
        </div>

        <div>
          <strong>{state.summary.active}</strong>
          <div>Active</div>
        </div>

        <div>
          <strong>{state.summary.completed}</strong>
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
            <article key={plan.id}>
              <strong>{plan.title}</strong>
              <div>{plan.objective}</div>
              <div>Status: {plan.status}</div>
              <div>
                Milestones: {plan.milestones.length}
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
